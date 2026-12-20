// Notes Harbour CI pipeline (ADR-0007). Runs on the Windows agent "windows-pc".
// Each roadmap step adds its stages: website (Step 4), API (Step 5), desktop build and signing (Step 6+).
// Nothing is hosted until launch (ADR-0013): every service a test needs runs in Docker on the PC.
pipeline {
  agent { label 'windows' }

  environment {
    // Jenkins' own PostgreSQL + Mailpit, separate from the owner's (docs/runbooks/jenkins.md):
    // another compose project name and other ports, so builds never touch local data.
    CI_COMPOSE = 'docker compose -p notes-harbour-ci -f infra/dev/docker-compose.yml'
    NH_DB_PORT = '5434'
    NH_MAIL_UI_PORT = '8026'
    NH_SMTP_PORT = '1026'
    TEST_DATABASE_URL = 'postgresql+psycopg://notes:notes@127.0.0.1:5434/notes_harbour_test' // local-only password  // pragma: allowlist secret
    E2E_MAILPIT_URL = 'http://127.0.0.1:8026'
    E2E_SMTP_PORT = '1026'
    UV = '..\\..\\.venv-tools\\Scripts\\uv.exe' // from services/api
  }

  options {
    timestamps()
    timeout(time: 60, unit: 'MINUTES') // browser tests on real Edge are slow on a busy PC
    buildDiscarder(logRotator(numToKeepStr: '30'))
    disableConcurrentBuilds()
  }

  stages {
    stage('Tools') {
      steps {
        // Developer tools live in a repo-local venv, never in the agent's main Python.
        bat 'if not exist .venv-tools python -m venv .venv-tools'
        bat '.venv-tools\\Scripts\\python.exe -m pip install --disable-pip-version-check -q -r requirements-tools.txt'
      }
    }

    stage('Install') {
      steps {
        script {
          // Self-healing install: if node_modules is damaged (e.g. half-deleted, build #5), pnpm can report
          // "Already up to date" and then fail on a missing file. Then remove the folders and install once more.
          int status = bat(returnStatus: true, script: 'pnpm install --frozen-lockfile')
          if (status != 0) {
            echo 'node_modules looked damaged - removing it and installing again.'
            bat 'for %%d in (node_modules apps\\website\\node_modules packages\\shared\\node_modules) do if exist %%d rmdir /s /q %%d'
            bat 'pnpm install --frozen-lockfile'
          }
        }
      }
    }

    stage('Services: start') {
      steps {
        // PostgreSQL (with the test database) and Mailpit for the API and browser tests. --wait = until healthy.
        bat "%CI_COMPOSE% up -d --wait postgres mailpit"
      }
    }

    stage('Quality checks') {
      steps {
        // Formatting, whitespace, YAML/JSON, large files, private keys, secrets, Ruff, Prettier.
        bat '.venv-tools\\Scripts\\pre-commit.exe run --all-files --show-diff-on-failure'
        bat 'pnpm lint'
        bat 'pnpm format:check'
      }
    }

    stage('Tests') {
      steps {
        bat 'pnpm test'
      }
    }

    stage('Security') {
      steps {
        bat 'if not exist reports mkdir reports'
        script {
          // pnpm audit exits with an error for two very different reasons:
          //  - high or critical vulnerabilities in our JavaScript dependencies -> the build FAILS;
          //  - npm's audit service could not be reached (a network problem, even after the retries in .npmrc)
          //    -> the build is marked UNSTABLE (yellow) and the remaining stages still run.
          int status = bat(returnStatus: true, script: 'pnpm audit --audit-level high > reports\\pnpm-audit.txt 2>&1')
          String output = readFile('reports/pnpm-audit.txt')
          echo output
          if (status != 0) {
            boolean networkProblem = false
            for (String marker : ['ERR_SOCKET_TIMEOUT', 'FetchError', 'ECONNRESET', 'ETIMEDOUT', 'ENOTFOUND', 'EAI_AGAIN', 'AUDIT_BAD_RESPONSE']) {
              if (output.contains(marker)) { networkProblem = true }
            }
            if (networkProblem) {
              unstable('Dependency audit could not reach npm; rerun the build later (docs/runbooks/jenkins.md).')
            } else {
              error('Dependency audit found high or critical vulnerabilities: see reports/pnpm-audit.txt.')
            }
          }
        }
        // Full JSON report for the archive (never fails the build).
        bat 'pnpm audit --json > reports\\pnpm-audit.json || exit /b 0'
      }
    }

    // ---------- API (Step 5, docs/lld/api-lld.md) ----------
    stage('API: checks') {
      steps {
        dir('services/api') {
          bat '%UV% sync --frozen'
          bat '%UV% lock --check' // uv.lock matches pyproject.toml
          bat '%UV% run --frozen ruff check .'
          bat '%UV% run --frozen ruff format --check .'
          bat '%UV% run --frozen mypy'
        }
        // The website's API types must match the contract (docs/api/openapi.json, checked by an API test).
        bat 'pnpm --filter @notes-harbour/shared api:types'
        bat 'git diff --exit-code -- packages/shared/src/api/schema.d.ts'
      }
    }

    stage('API: tests') {
      steps {
        bat 'if not exist reports mkdir reports'
        dir('services/api') {
          // Unit + integration tests against Jenkins' PostgreSQL (TEST_DATABASE_URL); fails under 80% coverage.
          bat '%UV% run --frozen pytest --cov --cov-report=term --junitxml=..\\..\\reports\\api-junit.xml -o faulthandler_timeout=120'
        }
      }
      post {
        always {
          junit testResults: 'reports/api-junit.xml', allowEmptyResults: true
        }
      }
    }

    stage('API: security') {
      steps {
        script {
          // Known vulnerabilities in the API's Python libraries. Like pnpm audit: real findings fail the build,
          // a network problem marks it UNSTABLE.
          int status = 0
          dir('services/api') {
            status = bat(returnStatus: true, script: '%UV% run --frozen pip-audit --progress-spinner off > ..\\..\\reports\\pip-audit.txt 2>&1')
          }
          String output = readFile('reports/pip-audit.txt')
          echo output
          if (status != 0) {
            boolean networkProblem = false
            for (String marker : ['ConnectionError', 'ReadTimeout', 'Max retries', 'NameResolutionError', 'SSLError']) {
              if (output.contains(marker)) { networkProblem = true }
            }
            if (networkProblem) {
              unstable('pip-audit could not reach the vulnerability database; rerun the build later.')
            } else {
              error('pip-audit found known vulnerabilities: see reports/pip-audit.txt.')
            }
          }
        }
      }
    }

    // ---------- Website (Step 4, docs/lld/website-lld.md) ----------
    stage('Website: typecheck') {
      steps {
        bat 'pnpm --filter @notes-harbour/website typecheck'
      }
    }

    stage('Website: build') {
      steps {
        // Production settings: SITE_URL empty = the domain from site.config; NOINDEX=false = indexable.
        // The build also runs scripts/check-build.mjs, so a missing page, wrong noindex or CSP gap fails here.
        withEnv(['SITE_URL=', 'NOINDEX=false']) {
          bat 'pnpm --filter @notes-harbour/website build'
        }
      }
    }

    stage('Website: browser tests') {
      steps {
        // Playwright on the PC's Microsoft Edge (no browser download). CI=1: JUnit report + one retry.
        // e2e builds the site for the tests and starts a test API on port 8001 with Jenkins' database and Mailpit
        // (TEST_DATABASE_URL, E2E_SMTP_PORT, E2E_MAILPIT_URL above).
        withEnv(['CI=1']) {
          bat 'pnpm --filter @notes-harbour/website e2e'
        }
      }
      post {
        always {
          junit testResults: 'apps/website/test-results/junit.xml', allowEmptyResults: true
          archiveArtifacts artifacts: 'apps/website/test-results/**', allowEmptyArchive: true
        }
      }
    }

    stage('Deploy: staging') {
      // Only builds of main deploy (this job builds main; GIT_BRANCH is e.g. "origin/main").
      when { expression { (env.GIT_BRANCH ?: '').endsWith('main') } }
      steps {
        // Token and account id come from Jenkins credentials (infra/jenkins/casc.yaml); Jenkins masks them in logs.
        withCredentials([
          string(credentialsId: 'cloudflare-api-token', variable: 'CLOUDFLARE_API_TOKEN'),
          string(credentialsId: 'cloudflare-account-id', variable: 'CLOUDFLARE_ACCOUNT_ID')
        ]) {
          script {
            if (!(env.CLOUDFLARE_API_TOKEN ?: '').trim()) {
              echo 'Deploy skipped: Cloudflare not configured yet (see docs/runbooks/website-deploy.md).'
              return
            }
            // Staging build: its own URL and hidden from search engines.
            withEnv(['SITE_URL=https://staging.notes-harbour.pages.dev', 'NOINDEX=true']) {
              bat 'pnpm --filter @notes-harbour/website build'
              bat 'pnpm --filter @notes-harbour/website exec wrangler pages deploy build/client --project-name notes-harbour --branch staging --commit-dirty=true'
            }
          }
        }
      }
    }
  }

  post {
    always {
      archiveArtifacts artifacts: 'reports/**', allowEmptyArchive: true
      // Remove Jenkins' PostgreSQL + Mailpit and their data (never the owner's: different project name).
      bat(returnStatus: true, script: "%CI_COMPOSE% down -v")
    }
    // No workspace clean-up on purpose: deleting node_modules on Windows can fail halfway (locked or long-path
    // files) and leave a broken install (build #5). Keeping it is safe — `pnpm install --frozen-lockfile` keeps
    // it exactly in step with the lockfile — and makes builds faster.
  }
}
