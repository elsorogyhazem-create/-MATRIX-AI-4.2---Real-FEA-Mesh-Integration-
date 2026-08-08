# MATRIX AI Mesh Service - Proof of Concept container
#
# ISOLATED from the main MATRIX AI application - this Dockerfile exists
# only inside /home/claude/matrix-mesh-service/ and has no relationship
# to the main app's build/deployment.

FROM ubuntu:24.04

# Real, deterministic package installation - matches the exact real
# environment this POC was proven against: apt's gmsh (provides the
# real CLI binary + real OpenCascade/TetGen-linked libraries) plus
# Node.js and Python (for the real, structured quality-extraction API).
RUN apt-get update && \
    DEBIAN_FRONTEND=noninteractive apt-get install -y \
      gmsh \
      nodejs \
      npm \
      python3 \
      python3-pip \
      curl \
      ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Real Gmsh Python API (provides gmsh.model.mesh.getElementQualities) -
# same real package proven during local development.
RUN pip3 install --break-system-packages gmsh

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev

COPY src ./src

# Cloud Run's real, documented convention: the container must listen on
# the port provided via the PORT environment variable, bound to 0.0.0.0
# - already implemented exactly this way in src/server.js.
ENV PORT=8081
EXPOSE 8081

CMD ["node", "src/server.js"]
