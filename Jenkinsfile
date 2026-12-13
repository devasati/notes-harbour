// Notes Harbour CI pipeline (ADR-0007). Runs on the Windows agent "windows-pc".
// Each roadmap step adds its stages (website build, API tests, desktop build and signing...).
pipeline {
  agent { label 'windows' }

  options {
    timestamps()
    timeout(time: 30, unit: 'MINUTES')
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
        bat 'pnpm install --frozen-lockfile'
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
        // Fails on high or critical advisories in JavaScript dependencies.
        bat 'pnpm audit --audit-level high'
        bat 'pnpm audit --json > reports\\pnpm-audit.json || exit /b 0'
      }
    }

    stage('Build') {
      steps {
        echo 'Nothing to build yet: the website (Step 4), API (Step 5) and desktop app (Step 6) add their builds here.'
      }
    }
  }

  post {
    always {
      archiveArtifacts artifacts: 'reports/**', allowEmptyArchive: true
    }
    cleanup {
      cleanWs(deleteDirs: true, notFailBuild: true, patterns: [[pattern: 'node_modules/**', type: 'INCLUDE']])
    }
  }
}
