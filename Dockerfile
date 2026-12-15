# syntax=docker/dockerfile:1.10
#
# Pinned build: base images by tag and digest, npm dependencies by package-lock.json,
# and the bundled DSOMM model by release tag and sha256 checksum.
# Dependabot updates the image tags and digests.

# Node 24 LTS: Angular 22 requires node ^22.22.3 || ^24.15.0 || >=26.0.0
FROM docker.io/library/node:24.24.0-alpine3.25@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4 AS build

ARG COMMIT_HASH
ARG COMMIT_DATE
ARG GIT_BRANCH

WORKDIR /usr/src/app
COPY package.json package-lock.json ./

# Install exactly the versions in package-lock.json.
# Native dependencies (esbuild, lmdb, msgpackr-extract) ship prebuilt musl binaries.
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build --configuration=production

RUN mkdir -p /usr/src/app/dist/dsomm/assets && \
    echo "commit: \"${COMMIT_HASH:-unknown}\"" > /usr/src/app/dist/dsomm/assets/build-info.yaml && \
    echo "commit_date: \"${COMMIT_DATE:-unknown}\"" >> /usr/src/app/dist/dsomm/assets/build-info.yaml && \
    echo "branch: \"${GIT_BRANCH:-unknown}\"" >> /usr/src/app/dist/dsomm/assets/build-info.yaml


FROM docker.io/library/caddy:2.11.9@sha256:ba5419d52b77fc3e52d78418342ed27f009d9d36dbae790d12a5dfbbde1b4ab7
ENV PORT=8080

# Release of DevSecOps-MaturityModel-data used for the bundled model, and the sha256 of its
# generated/model.yaml. The application fetches the configured model URL at startup and
# falls back to this copy. To update both values:
#   curl -sL https://raw.githubusercontent.com/devsecopsmaturitymodel/DevSecOps-MaturityModel-data/<tag>/generated/model.yaml | sha256sum
ARG DSOMM_DATA_REF=v5.1.0
ARG DSOMM_DATA_SHA256=319f86d788484f03ac70e39ad1dfb31c09b54a90c38c73abeb6dc945beb68e55

COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build ["/usr/src/app/dist/dsomm/", "/srv"]
ADD --chmod=644 --checksum=sha256:${DSOMM_DATA_SHA256} \
    https://raw.githubusercontent.com/devsecopsmaturitymodel/DevSecOps-MaturityModel-data/${DSOMM_DATA_REF}/generated/model.yaml \
    /srv/assets/YAML/default/model.yaml
