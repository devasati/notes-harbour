// Notes Harbour CI pipeline (ADR-0007). Runs on the Windows agent "windows-pc".
// Each roadmap step adds its stages: website (Step 4, below), API (Step 5), desktop build and signing (Step 6+).
pipeline {
  agent { label 'windows' }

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
    }
    // No workspace clean-up on purpose: deleting node_modules on Windows can fail halfway (locked or long-path
    // files) and leave a broken install (build #5). Keeping it is safe — `pnpm install --frozen-lockfile` keeps
    // it exactly in step with the lockfile — and makes builds faster.
  }
}
