// ATS keyword matcher: compares a resume with a job description.
//
// Keywords come from a dictionary of common skill phrases with aliases
// (k8s = Kubernetes), plus any extra keywords the caller passes. Matching is
// whole-phrase, so "Java" does not match "JavaScript" and "SQL" does not match
// "PostgreSQL" (though PostgreSQL experience does imply SQL, see IMPLIES).

import { normalize } from './schema.js'

// "Canonical|alias|alias". An alias starting with "!" matches case-sensitively
// (for words that are also plain English, like Go or Swift).
const TERMS = `
JavaScript|js|ecmascript|es6
TypeScript
Python
Java
C++|cpp
C#|csharp
Go|golang|!Go
Rust|!Rust
Kotlin
Swift|!Swift
Ruby
PHP
Scala
Dart|!Dart
MATLAB
Bash|shell scripting|shell scripts
PowerShell
SQL
NoSQL
HTML|html5
CSS|css3
Sass|scss
React|react.js|reactjs
Next.js|nextjs
Vue.js|vue|vuejs
Angular|angularjs
Svelte
Redux
Tailwind CSS|tailwind|tailwindcss
Bootstrap
jQuery
Webpack
Vite
React Native
Flutter
GraphQL
REST APIs|rest api|restful|restful apis|!REST
gRPC
WebSockets|websocket
Node.js|nodejs|node js|!Node
Express.js|expressjs|!Express
NestJS
Django
Flask
FastAPI
Spring Boot|spring framework
Ruby on Rails|rails|!Rails
Laravel
.NET|dotnet|asp.net|.net core
Microservices|microservice|microservice architecture
Kafka|apache kafka
RabbitMQ
Redis
Elasticsearch|elastic search
PostgreSQL|postgres
MySQL
MongoDB|mongo
SQLite
DynamoDB
Cassandra
SQL Server|mssql|ms sql
Firebase
Supabase
Prisma
AWS|amazon web services
Azure|microsoft azure
GCP|google cloud|google cloud platform
Docker|containerization
Kubernetes|k8s
Terraform
Ansible
Jenkins
GitHub Actions
GitLab CI|gitlab ci/cd
CI/CD|ci cd|cicd|continuous integration|continuous delivery|continuous deployment
Linux|unix
Nginx
Serverless
AWS Lambda|!Lambda
CloudFormation
Helm|!Helm
Prometheus
Grafana
Datadog
Git
DevOps
Infrastructure as Code|iac
Site Reliability Engineering|sre
Machine Learning|ml
Deep Learning
NLP|natural language processing
Computer Vision
TensorFlow
PyTorch
scikit-learn|sklearn|scikit learn
Pandas
NumPy
Apache Spark|pyspark|!Spark
Hadoop
Airflow|apache airflow
dbt
Snowflake
BigQuery
Databricks
Tableau
Power BI|powerbi
Excel|microsoft excel|ms excel|!Excel
ETL|elt
Data Analysis|data analytics|data analyst
Data Visualization|data viz
Statistics|statistical analysis
LLMs|llm|large language models|large language model
Generative AI|genai|gen ai
RAG|retrieval augmented generation|retrieval-augmented generation
Prompt Engineering
A/B Testing|ab testing|a/b tests|split testing
Data Modeling|data modelling
Unit Testing|unit tests
Integration Testing|integration tests
End-to-End Testing|e2e testing|e2e tests
Jest
Cypress
Playwright
Selenium
Pytest
JUnit
TDD|test-driven development|test driven development
Agile
Scrum
Kanban
System Design
Distributed Systems
Data Structures
Algorithms
OOP|object-oriented programming|object oriented programming|object-oriented design
Design Patterns
Code Review|code reviews
Performance Optimization|performance tuning
Scalability|scalable systems
Security|application security
OAuth|oauth2|oauth 2.0
Authentication|auth
Accessibility|a11y|wcag
SEO|search engine optimization
Responsive Design|responsive web design
UI/UX|ux|user experience|ui design|ux design|!UI
Figma
Jira
Postman
iOS
Android
API Design|api development
Caching
Monitoring|observability
Debugging|troubleshooting
Leadership|led a team|team lead
Mentoring|mentorship|mentored|mentor|mentors
Communication|communication skills
Stakeholder Management|stakeholders
Cross-functional Collaboration|cross-functional|cross functional
Project Management
Product Management
Problem Solving|problem-solving
`

// Having the key covers the listed keywords too.
const IMPLIES = {
  PostgreSQL: ['SQL'],
  MySQL: ['SQL'],
  SQLite: ['SQL'],
  'SQL Server': ['SQL'],
  'Next.js': ['React'],
  'React Native': ['React'],
  'GitHub Actions': ['CI/CD'],
  'GitLab CI': ['CI/CD'],
  Jenkins: ['CI/CD'],
  'AWS Lambda': ['AWS', 'Serverless'],
  TypeScript: ['JavaScript'],
  PyTorch: ['Deep Learning'],
  TensorFlow: ['Deep Learning'],
  Kubernetes: ['Docker'],
  'Express.js': ['Node.js'],
  NestJS: ['Node.js'],
  MongoDB: ['NoSQL'],
  DynamoDB: ['NoSQL'],
  Cassandra: ['NoSQL'],
}

const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function aliasPattern(alias, { notSentenceStart = false } = {}) {
  // Spaces and hyphens are interchangeable: "test-driven" = "test driven".
  const body = alias
    .split(/[\s-]+/)
    .map(reEsc)
    .join('[\\s\\-]+')
  // No letter/digit/+/# on either side; a leading "." is not a boundary
  // ("node.js" must not match "js"), and a trailing ".x" is not either
  // ("Node" must not match inside "Node.js").
  // Case-sensitive words (Go, Rust, Excel) are skipped at the start of a
  // sentence or bullet, where they are usually plain English ("Go above...").
  const start = notSentenceStart ? '(?<!(?:^|[\\n.!?:•*-])\\s*)' : ''
  return `${start}(?<![A-Za-z0-9+#.])${body}(?![A-Za-z0-9+#]|\\.[A-Za-z0-9])`
}

function compile(lines) {
  return lines
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, ...aliases] = line.split('|')
      const sensitive = aliases.filter((a) => a.startsWith('!')).map((a) => a.slice(1))
      // A canonical name also listed as "!Name" is matched case-sensitively only.
      const insensitive = [name, ...aliases].filter((a) => !a.startsWith('!') && !sensitive.includes(a))
      const res = []
      if (insensitive.length) res.push(new RegExp(insensitive.map(aliasPattern).join('|'), 'gi'))
      if (sensitive.length) res.push(new RegExp(sensitive.map((a) => aliasPattern(a, { notSentenceStart: true })).join('|'), 'g'))
      return { name, res }
    })
}

const DICTIONARY = compile(TERMS)

/** Number of keyword dictionary entries (for docs and tests). */
export const DICTIONARY_SIZE = DICTIONARY.length

function countIn(term, text) {
  // Count distinct positions: one mention can match several aliases.
  const at = new Set()
  for (const re of term.res) {
    re.lastIndex = 0
    for (const m of text.matchAll(re)) at.add(m.index)
  }
  return at.size
}

/** Extra caller keywords become literal terms. */
function customTerms(list) {
  return (list || [])
    .map((k) => String(k).trim())
    .filter(Boolean)
    .map((k) => ({ name: k, res: [new RegExp(aliasPattern(k), 'gi')] }))
}

/** Keywords found in free text: [{ keyword, count }], most frequent first. */
export function extractKeywords(text, { extra = [] } = {}) {
  const t = String(text || '')
  const terms = [...DICTIONARY, ...customTerms(extra)]
  const seen = new Set()
  const out = []
  for (const term of terms) {
    if (seen.has(term.name.toLowerCase())) continue
    const count = countIn(term, t)
    if (count) {
      seen.add(term.name.toLowerCase())
      out.push({ keyword: term.name, count })
    }
  }
  return out.sort((a, b) => b.count - a.count || a.keyword.localeCompare(b.keyword))
}

/** Resume text by section, so results can say where a keyword appears. */
export function resumeSections(data) {
  const d = normalize(data)
  const join = (...xs) => xs.flat(Infinity).filter(Boolean).join('\n')
  return {
    header: join(d.basics.title),
    summary: join(d.summary),
    experience: join(d.experience.map((x) => [x.position, x.company, x.bullets])),
    projects: join(d.projects.map((x) => [x.name, x.technologies, x.bullets])),
    skills: join(d.skills.map((g) => [g.category, g.items])),
    education: join(d.education.map((x) => [x.degree, x.field, x.institution, x.details])),
    certifications: join(d.certifications.map((c) => [c.name, c.issuer])),
  }
}

/**
 * Score a resume against a job description.
 * Returns { score 0-100, matched: [{ keyword, count, sections, implied }],
 *           missing: [{ keyword, count }], total, tips }.
 * Keywords the job mentions more often weigh more (1, 1.5 or 2).
 */
export function matchJob(data, jobText, { extra = [] } = {}) {
  const wanted = extractKeywords(jobText, { extra })
  const sections = resumeSections(data)
  const terms = new Map([...DICTIONARY, ...customTerms(extra)].map((t) => [t.name.toLowerCase(), t]))

  const found = new Map() // keyword -> sections[]
  for (const { keyword } of wanted) {
    const term = terms.get(keyword.toLowerCase())
    const where = Object.entries(sections)
      .filter(([, text]) => countIn(term, text) > 0)
      .map(([k]) => k)
    if (where.length) found.set(keyword, where)
  }
  // Implied coverage, e.g. PostgreSQL in the resume covers SQL.
  const allText = Object.values(sections).join('\n')
  const implied = new Set()
  for (const [key, covers] of Object.entries(IMPLIES)) {
    const term = terms.get(key.toLowerCase())
    if (term && countIn(term, allText)) for (const c of covers) if (!found.has(c)) implied.add(c)
  }

  const weight = (count) => (count >= 3 ? 2 : count === 2 ? 1.5 : 1)
  let total = 0
  let got = 0
  const matched = []
  const missing = []
  for (const w of wanted) {
    const wt = weight(w.count)
    total += wt
    if (found.has(w.keyword)) {
      got += wt
      matched.push({ keyword: w.keyword, count: w.count, sections: found.get(w.keyword), implied: false })
    } else if (implied.has(w.keyword)) {
      got += wt * 0.75
      matched.push({ keyword: w.keyword, count: w.count, sections: [], implied: true })
    } else {
      missing.push({ keyword: w.keyword, count: w.count })
    }
  }

  const tips = []
  const onlyInSkills = matched.filter((m) => m.sections.length === 1 && m.sections[0] === 'skills').map((m) => m.keyword)
  if (onlyInSkills.length) tips.push(`Listed only under Skills, not shown in experience or projects: ${onlyInSkills.join(', ')}`)
  if (!wanted.length) tips.push('No known skill keywords found in the job description. Pass extra keywords to score against.')

  return {
    score: total ? Math.round((got / total) * 100) : 0,
    total: wanted.length,
    matched,
    missing,
    tips,
  }
}

