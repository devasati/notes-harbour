# Jenkins controller for Notes Harbour (ADR-0007). Configured entirely as code: plugins.txt + casc.yaml.
FROM jenkins/jenkins:lts-jdk21

# No setup wizard: users, security, the agent node and the pipeline job come from casc.yaml.
ENV JAVA_OPTS="-Djenkins.install.runSetupWizard=false"
ENV CASC_JENKINS_CONFIG=/usr/share/jenkins/casc.yaml

COPY --chown=jenkins:jenkins plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --plugin-file /usr/share/jenkins/ref/plugins.txt

COPY --chown=jenkins:jenkins casc.yaml /usr/share/jenkins/casc.yaml
