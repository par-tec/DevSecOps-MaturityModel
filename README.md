# Introduction

From a startup to a multinational corporation the software development industry is currently dominated by agile frameworks and product teams and as part of it DevOps strategies. It has been observed that during the implementation, security aspects are usually neglected or are at least not sufficient taken account of. It is often the case that standard safety requirements of the production environment are not utilized or applied to the build pipeline in the continuous integration environment with containerization or concrete docker. Therefore, the docker registry is often not secured which might result in the theft of the entire company’s source code.

The OWASP DevSecOps Maturity Model provides opportunities to harden DevOps strategies and shows how these can be prioritized.

With the help of DevOps strategies security can also be enhanced. For example, each component such as application libraries and operating system libraries in docker images can be tested for known vulnerabilities.

Attackers are intelligent and creative, equipped with new technologies and purpose. Under the guidance of the forward-looking DevSecOps Maturity Model, appropriate principles and measures are at hand implemented which counteract the attacks.

# Usage

Go to https://dsomm.owasp.org.

* _matrix_ shows the dimensions, subdimensions and activities are described.
* _Implementation Levels_ can be used to show the current implementation level by clicking on the specific activities which have been performed (it is recommended to use a gitops-like flow)
* _Mappings_ Shows mappings to other standards and provides the ability to download an excel sheet
* _Usage_ describes how to use DSOMM

In this [video](https://www.youtube.com/watch?v=tX9RHZ_O5NU) Timo Pagel describes different strategic approaches for your secure DevOps strategy. Their use of OWASP DSOMM in combination with [OWASP SAMM](https//owaspsamm.org) is explained.

In case you have evidence or review questions to gather evidence, you can add the attribute "evidence" to an activity which will be attached to an activity to provide it to your CISO or your customer's CISO.

## Client-only application

DSOMM is a single page application that runs entirely in the browser. It needs only a static file server (or the container below), with no server-side code.

* **Model source**: at startup the browser fetches the DSOMM model from the [latest published `model.yaml`](https://raw.githubusercontent.com/devsecopsmaturitymodel/DevSecOps-MaturityModel-data/main/generated/model.yaml). If that URL is unreachable, the `model.yaml` bundled with the application is used.
  * Change it per browser in _Settings → Model source_.
  * Share a link with `?model=<url>` to propose another model; the browser asks for confirmation before using it. Only `https://` URLs or paths on the same site are accepted.
  * Change the default of a deployment with `modelUrl` in [meta.yaml](src/assets/YAML/meta.yaml). Set `modelUrl: default/model.yaml` to always use the bundled or mounted file.
* **Local state**: team progress, evidence, teams, progress definitions and settings are stored in the browser's localStorage.
  * _Settings → Local data_: export a backup file, import it into another browser, or delete all local data (requires typing `DELETE`).
  * _Circular heatmap_: download or upload `team-progress.yaml` and `team-evidence.yaml`. Uploaded files are merged with the local state.
  * _Teams_: download or upload the team setup (`teams.yaml`).
  * _Data_: edit or paste teams, progress and evidence as YAML, in the same format as the files above. _Apply_ replaces the data of the tab; entries in the deployment's YAML files are loaded again at startup.

# Changes
Changes to the application are displayed at the release page of [DevSecOps-MaturityModel](https://github.com/devsecopsmaturitymodel/DevSecOps-MaturityModel-data/releases).

Changes to the maturity model content are displayed at the release page of [DevSecOps-MaturityModel-data](https://github.com/devsecopsmaturitymodel/DevSecOps-MaturityModel-data/releases).

# Community
Join #dsomm in [OWASP Slack](https://owasp.slack.com/join/shared_invite/zt-g398htpy-AZ40HOM1WUOZguJKbblqkw#/).
Create issues or even better Pull Requests in [github](https://github.com/wurstbrot/DevSecOps-MaturityModel/).

# Slides and talks
* [Video: OWASP (DevSecOps) Projects, 2021-04-28, OWASP Stammtisch Frankfurt](https://www.youtube.com/watch?v=8webiYnF56A)
* [Video: DSOMM Enhancement Workshop at Open Security Summit, 2021-04-16](https://youtu.be/H2BA6gaeKBE)
* [Video: Strategic Usage of the OWASP Software Assurance Maturity Model and the OWASP DevSecOps Maturity Model, OWASP Jakarta](https://m.youtube.com/watch?v=lLMLGIzl56M)
* [Video: GitHub practical DSOMM snippet on twitch](https://www.twitch.tv/githubenterprise/clip/EsteemedTriumphantMinkFailFish)
* [Blog: GitHub on DSOMM](https://github.blog/2020-08-06-achieving-devsecops-maturity-with-a-developer-first-community-driven-approach/) 2020
* [Video: Benutzung vom OWASP DevSecOps Maturity Model (German)](https://vimeo.com/456523229)
* [Online: OWASP DevSecOps Maturity Model - Culture (German)](https://www.meetup.com/de-DE/Breaking-Agile/) 2020-08-25
* [Video: Usage of the OWASP DevSecOps Maturity Model](https://www.youtube.com/watch?v=tX9RHZ_O5NU), [OWASP Ottawa Chapter](https://www.meetup.com/de-DE/OWASP-Ottawa/events/272355636/), 2020-08-17
* [Continuous Application Security Testing for Enterprise](https://docs.google.com/presentation/d/1dAewXIHgBEKHKwBPpM5N_G2eM6PRpduoGJrp6R6pNUI/edit?usp=sharing), DevOps Meetup Hamburg, 2019-09-26
* [DevSecOps Maturity Model](https://docs.google.com/presentation/d/1zF7c_0cPYBO7LHcLNtEApQBB_qJugXgRQUyiwBKKtKk/edit?usp=sharing), Open Security Summit, near London, 2018
* [Security in DevOps-Strategies](https://www.youtube.com/watch?v=gWjGWebWahE&t=448s), 28.09.2017, Hamburg, Germany
* [DevSecOps Maturity Model](https://docs.google.com/presentation/d/1rrbyXqxy3LXAJNPFrVH99mj_BNaJKymMsXZItYArWEM/edit?usp=sharing), 2017

# Assessment

In case you would like to perform a DevSecOps assessment, the following tools are available:

* Usage of the applicaton in a `container`.
* Development of an export to [OWASP Maturity Models](https://github.com/OWASP/Maturity-Models) (recommended for assessments with a lot of teams)
* Creation of your excel sheet (not recommended, you want to use DevOps, don't even try!)

## Container

1. Install [Docker](https://www.docker.com)
2. Run
   ```bash
   docker pull wurstbrot/dsomm:latest && docker run --rm -p 8080:8080 wurstbrot/dsomm:latest
   ```
3. Browse to <http://localhost:8080> (on macOS and Windows browse to <http://192.168.99.100:8080> if you are using docker-machine instead
   of the native docker installation)

For customized DSOMM, take a look at https://github.com/wurstbrot/DevSecOps-MaturityModel-custom.

### Use a specific model

By default the browser fetches the latest model from GitHub. To serve your own `model.yaml` instead, mount it and set `modelUrl: default/model.yaml` in a mounted `meta.yaml`:

```bash
wget https://raw.githubusercontent.com/devsecopsmaturitymodel/DevSecOps-MaturityModel-data/refs/heads/main/generated/model.yaml
cp src/assets/YAML/meta.yaml . && echo 'modelUrl: default/model.yaml' >> meta.yaml
docker run -p 8080:8080 \
  -v "$PWD/model.yaml:/srv/assets/YAML/default/model.yaml" \
  -v "$PWD/meta.yaml:/srv/assets/YAML/meta.yaml" \
  wurstbrot/dsomm:latest
```

The image bundles the model of the data repository release in the `DSOMM_DATA_REF` build argument, verified against `DSOMM_DATA_SHA256`. Both are pinned in the [Dockerfile](Dockerfile). To build with another release:

```bash
ref=<tag>
sha=$(curl -sL "https://raw.githubusercontent.com/devsecopsmaturitymodel/DevSecOps-MaturityModel-data/$ref/generated/model.yaml" | sha256sum | cut -d' ' -f1)
docker build --build-arg DSOMM_DATA_REF=$ref --build-arg DSOMM_DATA_SHA256=$sha -t dsomm .
```

If the old model version is still referenced, clear your browser cache!

### Download and upload the current state

To move the whole state between browsers, use _Settings → Local data → Export backup_ and _Import backup_.

To share the state with every user of a deployment:

1. Go to `/circular-heatmap`.
2. Download team progress and team evidence via buttons in the bottom-right.
3. Mount the downloaded YAML-files in the container:
   ```bash
   docker run -p 8080:8080 \
     -v "$PWD/team-evidence.yaml:/srv/assets/YAML/team-evidence.yaml" \
     -v "$PWD/team-progress.yaml:/srv/assets/YAML/team-progress.yaml" \
     wurstbrot/dsomm:latest
   ```
This approach also allows teams to perform self-assessment with changes tracked in a repository.

### Docker Compose

You can also track everything in a repository with a `docker compose` setup.

1. Ensure all files you want to track are present (`model.yaml`, `meta.yaml`, etc.).
2. Copy the upstream compose.yaml:
   ```bash
   wget https://raw.githubusercontent.com/devsecopsmaturitymodel/DevSecOps-MaturityModel/refs/heads/main/compose.yaml
   ```
3. Edit the file if necessary.
4. Start the service:
   ```bash
   docker compose up -d
   ```
5. Stop the service and delete the container:
   ```bash
   docker compose down
   ```

## Amazon EC2 Instance

1. In the _EC2_ sidenav select _Instances_ and click _Launch Instance_
2. In _Step 1: Choose an Amazon Machine Image (AMI)_ choose an _Amazon
   Linux AMI_ or _Amazon Linux 2 AMI_
3. In _Step 3: Configure Instance Details_ unfold _Advanced Details_ and
   copy the script below into _User Data_
4. In _Step 6: Configure Security Group_ add a _Rule_ that opens port 80
   for HTTP
5. Launch your instance
6. Browse to your instance's public DNS

```bash
#!/bin/bash
service docker start
docker run -d -p 80:8080 wurstbrot/dsomm:latest
```

## Generating the `model.yaml` file

The `model.yaml` file is generated and published by the [DevSecOps-MaturityModel-data repository](https://github.com/devsecopsmaturitymodel/DevSecOps-MaturityModel-data) in its `generated/` folder. This application does not generate it:

* at runtime, the browser fetches the configured model URL (see [Client-only application](#client-only-application));
* [src/assets/YAML/default/model.yaml](src/assets/YAML/default/model.yaml) is the bundled fallback; the container build replaces it with the file of the pinned `DSOMM_DATA_REF` release.

## Activity Definitions
The definition of the activities are in the [data-repository](https://github.com/devsecopsmaturitymodel/DevSecOps-MaturityModel-data). 

## Teams and Groups

To customize these teams, you can create your own [meta.yaml](src/assets/YAML/meta.yaml) file with your unique team definitions.

Assessments within the framework can be based on either a team or a specific application, which can be referred to as the context. Depending on how you define the context or teams, you may want to group them together.

Here are a couple of examples to illustrate this, in breakers the DSOMM word:
- Multiple applications (teams) can belong to a single overarching team (application).
- Multiple teams (teams) can belong to a larger department (group).

Feel free to create your own [meta.yaml](src/assets/YAML/meta.yaml) file to tailor the framework to your specific needs and mount it in your environment (e.g. kubernetes or docker).

Here is an example to start docker with customized meta.yaml:

```bash
# Customized meta.yaml
cp src/assets/YAML/meta.yaml .
docker run -v "$PWD/meta.yaml:/srv/assets/YAML/meta.yaml" -p 8080:8080 wurstbrot/dsomm

# Customized meta.yaml and model.yaml
cp src/assets/YAML/meta.yaml .
cp "$PWD/src/assets/YAML/generated/model.yaml" .
docker run \
  -v "$PWD/meta.yaml:/srv/assets/YAML/meta.yaml" \
  -v "$PWD/model.yaml:/srv/assets/YAML/default/model.yaml" \
  -p 8080:8080 wurstbrot/dsomm
```

In the corresponding [dimension YAMLs](https://github.com/devsecopsmaturitymodel/DevSecOps-MaturityModel-data/tree/main/src/assets/YAML/default), use:

```yaml
#[...]
      teamsImplemented:
        Default: false
        B: true
        C: true
      teamsEvidence:
        B: All team members completed OWASP Secure Coding Dojo training on 2025-01-11. 
        C: |
          The pentest report from 2025 has been split into Jira tasks under
          [TODO-123](https://jira.example.com/issues/TODO-123).
          
          _2025-04-01:_ All fixes of **critical** findings are deployed to production.
```

The `|` is YAML syntax to indicate that the evidence spans multiple lines. Markdown 
syntax can be used. The evidence is currently visible on the activity from the Matrix page.

# Back link

- [OWASP DevSecOps maturity model page](https://dsomm.owasp.org/)
- [OWASP DevSecOps project page](https://owasp.org/www-project-devsecops-maturity-model/)
- [OWASP](https://owasp.org)

# Your help is needed to perform

* Adding a manual on how to use DSOMM
* Integration of Incident Response
* DevSecOps Toolchain Categorization
* App Sec Maturity Models Mapping
* CAMS Categorization
* Adding assessment questions

# Multilanguage support
Multilanguage support is not given currently and not planned.

# Sponsors

[![Timo Pagel IT-Consulting](https://raw.githubusercontent.com/DefectDojo/Documentation/master/doc/img/timo-pagel-logo.png)](https://pagel.pro)

[![Apprio Inc](https://github.com/wurstbrot/DevSecOps-MaturityModel/raw/master-old/assets/images/Apiiro_black_logo.png)](https://apiiro.com/)

# Donations

If you are using the model or you are inspired by it, want to help but don't want to create pull requests? You can donate at the [OWASP Project Wiki Page](https://owasp.org/donate/?reponame=www-project-devsecops-maturity-model&title=OWASP+Devsecops+Maturity+Model). Donations might be used for the design of logos/images/design or travels.

# License

This program is free software: you can redistribute it and/or modify it under the terms of the [GPL 3](https://www.gnu.org/licenses/) license.

The intellectual property (content in the _data_ folder) is licensed under Attribution-ShareAlike.
An example attribution by changing the content:
> This work is based on the [OWASP DevSecOps Maturity Model](https://dsomm.owasp.org/).

The OWASP DevSecOps Maturity Model and any contributions are Copyright © by Timo Pagel 2017-2022.

# AI Usage
AI tools were used to assist in drafting and refining source code. All AI-assisted content has been reviewed by maintainers.
