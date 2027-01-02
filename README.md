# DevOps Task Manager

DevOps Task Manager is a full-stack task-management application with a React frontend and an Express REST API backed by MongoDB Atlas. The repository also includes Docker container definitions, GitHub Actions CI security checks, AWS infrastructure-as-code, and Kubernetes manifests for deploying the frontend.

This README documents only the technologies and resources currently implemented in the repository.

## Repository status

| Area | Implemented | Notes |
|---|---|---|
| React/Vite frontend | Yes | Task dashboard, authentication, and task management screens |
| Express REST API | Yes | JWT authentication and protected task/user endpoints |
| MongoDB/Mongoose | Yes | MongoDB Atlas is required through `MONGODB_URI` |
| Docker images | Yes | Separate multi-stage frontend and backend Dockerfiles |
| GitHub Actions | Yes | Gitleaks, lint, npm audit, Docker build, and Docker Hub push |
| Dependabot | Yes | npm, Terraform, Docker, and GitHub Actions updates |
| Terraform/AWS | Yes | VPC and Amazon EKS infrastructure |
| Kubernetes | Partially | Namespace, frontend Deployment, frontend Service, quota, and limit range |
| Automated tests | No test runner | Package scripts provide lint/build only |
| Kubernetes backend deployment | Not implemented | No backend Deployment, Service, or K8s secret manifest |
| Ingress/TLS | Not implemented | The frontend is exposed through NodePort |

## Table of Contents

- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Local Application Setup](#local-application-setup)
- [Docker and Containerization](#docker-and-containerization)
- [CI/CD Pipeline](#cicd-pipeline)
- [DevSecOps and Security](#devsecops-and-security)
- [AWS Infrastructure with Terraform](#aws-infrastructure-with-terraform)
- [Kubernetes Deployment](#kubernetes-deployment)
- [Configuration and Secrets](#configuration-and-secrets)
- [Testing and Verification](#testing-and-verification)
- [Troubleshooting](#troubleshooting)
- [Future Production Improvements](#future-production-improvements)
- [Author and Project Information](#author-and-project-information)

## Project Overview

### Application capabilities

- User registration and login
- JWT-based protected API access
- Current-user profile retrieval
- Task creation, listing, viewing, updating, and deletion
- Task filtering and dashboard views
- Authentication status handling in the frontend
- Health endpoint reporting database status, environment, and uptime

### Objectives

- Provide a practical task-management application with a separate frontend and REST API.
- Demonstrate secure application configuration and container packaging.
- Demonstrate automated source, dependency, and container-image CI workflows.
- Provision AWS networking and Amazon Elastic Kubernetes Service infrastructure with Terraform.
- Apply namespace-level resource controls and pod security policies to Kubernetes workloads.

## Architecture

```mermaid
flowchart LR
    Developer[Developer] --> GitHub[GitHub Repository]

    subgraph GitHubAutomation[GitHub Automation]
        Gitleaks[Gitleaks Secret Scan]
        Lint[Frontend and Backend ESLint]
        SCA[npm audit]
        Build[Build Docker Images]
        Push[Docker Hub Push]
        Dependabot[Weekly Dependabot]
    end

    GitHub --> Gitleaks
    Gitleaks --> Lint
    Lint --> SCA
    SCA -->|main branch| Build
    Build --> Push
    GitHub -. weekly .-> Dependabot

    Push --> DockerHub[Docker Hub]

    subgraph AWS[AWS Infrastructure]
        VPC[VPC and Public Subnets]
        EKS[Amazon EKS Cluster]
        Nodes[Managed EC2 Node Group]
        VPC --> EKS
        EKS --> Nodes
    end

    subgraph Kubernetes[prod Namespace]
        NodePort[NodePort 30080]
        Frontend[Frontend Deployment<br/>Nginx, port 8080]
        Quota[ResourceQuota]
        Limits[LimitRange]
        NodePort --> Frontend
    end

    DockerHub --> Frontend
    Nodes --> Kubernetes

    Browser[Browser] --> NodePort

    subgraph Application[Backend Runtime]
        Express[Express REST API<br/>port 5000]
        MongoDB[(MongoDB Atlas)]
        Express --> MongoDB
    end

    Browser -. API URL .-> Express
```

The backend and MongoDB runtime are implemented in source code and Docker, but Kubernetes Deployment and Service manifests for the backend are not included. The browser therefore uses the frontend API URL configured for local development or through a separately supplied build-time frontend configuration.

## Technology Stack

### Application development

| Technology | Repository evidence | Purpose |
|---|---|---|
| React 19 | `app/frontend/package.json` | Frontend UI |
| Vite 8 | `app/frontend/package.json` | Frontend development server and production build |
| React Router 7 | `app/frontend/package.json` | Client-side routing |
| Tailwind CSS 4 | `app/frontend/package.json` | Utility CSS support |
| Axios | `app/frontend/package.json` | HTTP API client |
| Node.js | Dockerfiles and backend manifest | Backend runtime |
| Express 5 | `app/backend/package.json` | REST API framework |
| Mongoose 9 | `app/backend/package.json` | MongoDB object modeling |
| MongoDB Atlas | `app/backend/src/config/db.js` | External data store |
| JSON Web Tokens | `jsonwebtoken` dependency | Authentication tokens |
| bcryptjs | Backend dependency | Password hashing |

### Container and orchestration

| Technology | Implemented use |
|---|---|
| Docker multi-stage builds | Separate backend and frontend Dockerfiles |
| Docker Buildx | GitHub Actions image builds |
| Docker Hub | Image publishing by GitHub Actions |
| Kubernetes | Frontend Deployment and NodePort Service |
| Amazon EKS | Terraform-managed cluster |
| Amazon EC2 managed node groups | Terraform-managed worker nodes |

### CI/CD and automation

| Technology | Implemented use |
|---|---|
| GitHub Actions | Push-triggered CI pipeline |
| Gitleaks | Repository secret scanning |
| ESLint | Frontend and backend linting |
| npm audit | High-severity dependency audit, reported without blocking |
| Docker Buildx/Build Push | Docker image publishing |
| Dependabot | Weekly dependency and ecosystem update checks |

### Infrastructure as code and AWS

| Technology | Implemented use |
|---|---|
| Terraform 1.5+ requirement | Infrastructure provisioning |
| AWS provider 6.x | AWS resources |
| Amazon VPC | Custom VPC and public subnets |
| Internet Gateway | Public internet routing |
| Amazon EKS | Kubernetes control plane |
| AWS IAM | EKS and node-group service roles |
| S3 Terraform backend | Remote state in a configured bucket |

### DevSecOps

- Gitleaks secret scanning
- ESLint static analysis
- npm dependency auditing
- Helmet security headers
- CORS origin allowlisting
- Express rate limiting
- Incoming key sanitization against MongoDB operator injection
- Kubernetes Pod Security Standards
- Kubernetes container privilege restrictions
- Distroless backend image
- Nginx unprivileged frontend image

### Monitoring and observability

No dedicated metrics, centralized logging, tracing, or alerting platform is configured. Implemented application and container health checks are described below.

## Repository Structure

```text
Devops-task-manager/
├── .github/
│   ├── dependabot.yaml
│   └── workflows/
│       └── main.yml
├── app/
│   ├── backend/
│   │   ├── Dockerfile
│   │   ├── .dockerignore
│   │   ├── package.json
│   │   ├── server.js
│   │   └── src/
│   │       ├── config/
│   │       ├── controllers/
│   │       ├── middleware/
│   │       ├── models/
│   │       ├── routes/
│   │       ├── services/
│   │       └── utils/
│   └── frontend/
│       ├── Dockerfile
│       ├── .dockerignore
│       ├── .env.example
│       ├── package.json
│       ├── vite.config.js
│       └── src/
│           ├── components/
│           ├── context/
│           ├── hooks/
│           ├── layouts/
│           ├── pages/
│           ├── services/
│           └── utils/
├── k8s/
│   ├── namespace.yaml
│   ├── frontend-deploy.yaml
│   ├── frontend-service.yaml
│   ├── limitRange.yaml
│   └── Resource_Quota.yaml
├── terraform/
│   ├── main.tf
│   ├── provider.tf
│   ├── variables.tf
│   ├── .terraform.lock.hcl
│   └── modules/
│       ├── vpc/
│       └── eks/
├── .gitignore
├── README.md
└── steps.txt
```

- `.github/workflows/main.yml` defines pushes, linting, secret scanning, dependency auditing, and Docker publishing.
- `.github/dependabot.yaml` defines weekly npm, Terraform, Docker, and GitHub Actions update checks.
- `app/backend` contains the Express API, Mongoose models, authentication, validation, route, service, and controller layers.
- `app/frontend` contains the React application and Vite build configuration.
- `k8s` contains the frontend deployment architecture and namespace resource controls.
- `terraform/modules/vpc` creates the VPC, Internet Gateway, public subnets, route table, and route associations.
- `terraform/modules/eks` creates the EKS cluster, cluster/node IAM roles, policy attachments, and managed node group.
- `terraform/provider.tf` configures the AWS provider and S3 backend.
- `steps.txt` is a brief development journal and is not a deployment procedure.
- `terraform/all-terraform-code.txt` is a generated or consolidated text file and is ignored by Git according to `.gitignore`; the Terraform sources are the `.tf` files.

## Local Application Setup

### Prerequisites

- Git
- Node.js 18 or newer; the Docker images currently use Node 26 base images
- npm
- A MongoDB Atlas connection URI
- A JWT secret of at least 32 characters for production
- Docker, if running containers locally
- AWS CLI and Terraform 1.5 or newer, for infrastructure provisioning
- `kubectl`, for Kubernetes deployment

### 1. Clone the repository

```bash
git clone https://github.com/kashifhm333/devops-task-manager.git
cd devops-task-manager
```

### 2. Configure the backend

Create `app/backend/.env`:

```dotenv
PORT=5000
NODE_ENV=development
MONGODB_URI=<mongodb-atlas-connection-uri>
JWT_SECRET=<minimum-32-character-secret-for-production>
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

`MONGODB_URI` and `JWT_SECRET` are required. The backend throws a startup error if either value is missing.

### 3. Configure the frontend

The frontend example is already available at `app/frontend/.env.example`:

```bash
cp app/frontend/.env.example app/frontend/.env
```

Its configured value is:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

### 4. Install dependencies

```bash
cd app/backend
npm ci

cd ../frontend
npm ci
```

### 5. Start the backend

```bash
cd app/backend
npm run dev
```

For a normal Node.js start:

```bash
npm start
```

The backend listens on port `5000` unless `PORT` is overridden.

### 6. Start the frontend

In a separate terminal:

```bash
cd app/frontend
npm run dev
```

Vite is configured to serve on `http://localhost:5173`.

### 7. Access the application

- Frontend: `http://localhost:5173`
- Backend root: `http://localhost:5000/`
- Backend health: `http://localhost:5000/api/health`

### Local verification

```bash
cd app/backend
npm run lint

cd ../frontend
npm run lint
npm run build
```

## Docker and Containerization

### Backend image

The backend Dockerfile:

- Uses `node:26.15-bookworm-slim` for dependency installation
- Installs production dependencies with `npm ci --omit=production`
- Uses `gcr.io/distroless/nodejs26-debian13:nonroot` for the runtime image
- Runs `server.js`
- Performs a Docker health check against `/api/health` on port `5000` by default
- Uses `PORT` at runtime for the health check

Build and run:

```bash
docker build -t devops-task-manager-backend:local ./app/backend

docker run --rm --name task-manager-backend \
  -p 5000:5000 \
  -e PORT=5000 \
  -e NODE_ENV=production \
  -e MONGODB_URI='<mongodb-atlas-connection-uri>' \
  -e JWT_SECRET='<minimum-32-character-secret>' \
  -e JWT_EXPIRES_IN=1d \
  -e CLIENT_URL='http://localhost:5173' \
  devops-task-manager-backend:local
```

The container is distroless and does not provide an interactive shell for debugging.

### Frontend image

The frontend Dockerfile:

- Uses `node:26.15-bookworm-slim` for building
- Runs `npm ci` and `npm run build`
- Copies `dist` into `nginxinc/nginx-unprivileged:alpine`
- Exposes container port `8080`
- Runs an HTTP health check against `/`

Build and run:

```bash
cd app/frontend
cp .env.example .env
docker build -t devops-task-manager-frontend:local .

docker run --rm --name task-manager-frontend -p 8080:8080 devops-task-manager-frontend:local
```

Open `http://localhost:8080`.

The Dockerfile does not declare a build `ARG` or implement a runtime API URL mechanism. Vite reads `VITE_API_URL` from the frontend build environment; the checked-in `.env.example` has the local API URL. To use another API URL in a production build, provide a build-time environment/file configuration before running `npm run build` or modify the Docker build configuration to add an explicit `ARG`.

### CI image names and tags

GitHub Actions builds images in Docker Hub as:

```text
<DOCKERHUB_USERNAME>/devops-task-manager-backend
<DOCKERHUB_USERNAME>/devops-task-manager-frontend
```

Each image receives:

- `latest`
- The immutable Git commit SHA tag

The Kubernetes frontend Deployment uses:

```text
kashifhm333/devops-task-manager-frontend:latest
```

### Container troubleshooting

```bash
docker build -t devops-task-manager-backend:local ./app/backend
docker build -t devops-task-manager-frontend:local ./app/frontend
docker ps
docker logs task-manager-backend
docker logs task-manager-frontend
docker inspect task-manager-backend
docker inspect task-manager-frontend
```

## CI/CD Pipeline

The workflow is [main.yml](.github/workflows/main.yml), named **Devops and Devsecops full pipeline**.

### Triggers

It runs on pushes to:

- `main`
- `testing`

Pull requests do not trigger this workflow.

### Jobs

| Job | Matrix | Behavior |
|---|---|---|
| `gitleaks` | No matrix | Fetches full history and scans it with Gitleaks |
| `lint` | Frontend and backend | Uses Node.js 26 and runs `npm ci`, then `npm run lint` |
| `sca` | Frontend and backend | Uses Node.js 26, runs `npm ci`, and runs `npm audit --audit-level=high \|\| true` |
| `build` | Backend and frontend | Runs only for `refs/heads/main`; logs in to Docker Hub and pushes images |

### Pipeline flow

```mermaid
flowchart LR
    Push[Push to main or testing] --> Gitleaks
    Push --> Lint
    Push --> SCA

    Gitleaks --> BuildGate{main branch?}
    Lint --> BuildGate
    SCA --> BuildGate

    BuildGate -->|No: testing| Stop[No Docker build]
    BuildGate -->|Yes: main| Build[Buildx Build]
    Build --> Login[Docker Hub Login]
    Login --> PushImages[Push latest and SHA tags]
```

The build job declares `gitleaks`, `lint`, and `sca` as dependencies. However, `npm audit` uses `|| true`, so audit findings do not fail the workflow. Gitleaks and lint results can fail their respective jobs. The workflow does not run application tests, Terraform validation, Kubernetes deployment, vulnerability scanning, or SBOM generation.

### Required GitHub Actions secrets

| Secret | Used by |
|---|---|
| `GITHUB_TOKEN` | Gitleaks/GitHub integration |
| `DOCKERHUB_USERNAME` | Docker image repository name |
| `DOCKERHUB_TOKEN` | Docker Hub authentication |

Configure repository or environment secrets rather than placing values in workflow files.

## DevSecOps and Security

### Secret scanning

Gitleaks runs on pushes to `main` and `testing` using full Git history. Gitleaks artifact upload is disabled. Findings reported by Gitleaks can fail or surface the workflow job according to its action behavior.

### Dependency scanning

Dependabot checks npm dependencies in both application directories weekly on Monday. It also checks Terraform modules, Docker dependencies in `k8s`, and GitHub Actions dependencies.

The CI workflow runs `npm audit --audit-level=high` for both application components. The command is appended with `|| true`, so it reports vulnerabilities but does not block the pipeline.

### Static application analysis

Both application packages have ESLint scripts:

```bash
npm run lint
```

Lint executes in the CI matrix for `app/frontend` and `app/backend`.

### Application security controls

- Helmet sets security headers.
- CORS only allows origins in `CLIENT_URL`.
- Authentication endpoints allow 25 requests per 15 minutes.
- General API routes allow 300 requests per 15 minutes.
- Request JSON bodies are limited to 10 KB.
- JWT access is required for task routes.
- Incoming object keys are sanitized against MongoDB operator-injection patterns.
- Passwords use bcrypt-based hashing.
- Graceful shutdown closes database connections.

### Container security

- Backend runtime image is a non-root distroless image.
- Frontend runtime image is `nginxinc/nginx-unprivileged`.
- Frontend Pod runs as UID 101, uses a restricted Kubernetes security context, drops all Linux capabilities, and disables privilege escalation.
- Docker health checks are defined for both containers.

### Kubernetes security

The `prod` namespace enforces, audits, and warns under the `restricted` Pod Security Standard. No Kubernetes Secret manifests are stored in this repository.

### Implemented security limitations

- No Docker image vulnerability scanner is configured in GitHub Actions.
- No Terraform security scanner is configured.
- No Kubernetes manifest security scanner is configured.
- No automated application test suite is configured.
- No S3 state lock resource is configured; the backend block contains no DynamoDB lock table.
- The project should not be described as production-certified or completely secure.

## AWS Infrastructure with Terraform

### Provider and state

The AWS provider uses:

- Region: `ap-southeast-2`
- Required Terraform: `>= 1.5.0`
- AWS provider: `~> 6.0`
- S3 backend bucket: `devops-task-manager-s3-backend`
- State key: `eks-project/terraform.tfstate`
- State region: `ap-southeast-2`

The repository does not include a remote-state lock table.

### Prerequisites

- Terraform 1.5 or newer
- AWS CLI
- AWS credentials or a role with permission to create VPC, IAM, and EKS resources
- Permission to read and write the configured S3 backend bucket
- `kubectl` for post-provisioning cluster access

Authentication can use the standard AWS credential provider chain, including environment variables, AWS profiles, or IAM roles. Do not commit credentials to the repository.

### Provisioning workflow

```bash
cd terraform
terraform init
terraform fmt -check
terraform validate
terraform plan
terraform apply
```

Destroy only after confirming it is safe:

```bash
terraform destroy
```

### Module relationship

```mermaid
flowchart TD
    Root[Root variables.tf] --> VPC[VPC module]
    VPC --> Subnets[Public subnets]
    Subnets --> EKS[EKS module]
    EKS --> Cluster[EKS control plane]
    EKS --> NodeGroup[Managed node group]
```

The root module passes public subnet IDs from the VPC module to the EKS module.

### VPC module

The VPC module creates:

- VPC CIDR `10.0.0.0/16`
- Internet Gateway
- Two public subnets:
  - `10.0.1.0/24` in `ap-southeast-2a`
  - `10.0.2.0/24` in `ap-southeast-2b`
- Public route table with a `0.0.0.0/0` route
- Route-table associations
- Public IP assignment on subnets

The configuration does not create private subnets or NAT Gateways.

### EKS module

The EKS module creates:

- Cluster name `devops-task-manager`
- Kubernetes version `1.36`
- Public and private control-plane endpoint access
- API-and-ConfigMap authentication mode
- Bootstrap cluster creator administrative permissions
- Control-plane logging for API, audit, authenticator, controller manager, and scheduler logs
- Cluster IAM role and required managed policies
- Managed node IAM role and worker, CNI, and ECR pull policies
- On-demand EC2 node group
- Instance type `c7i-flex.large`
- Node scaling: minimum 1, desired 1, maximum 2
- Node-group rolling update with maximum 1 unavailable

The cluster and node group use the public subnets created by the VPC module.

### Root variables

| Variable | Default |
|---|---|
| `aws_region` | `ap-southeast-2` |
| `environment` | `Production` |
| `vpc_cidr` | `10.0.0.0/16` |
| `cluster_name` | `devops-task-manager` |
| `public_subnet_cidr` | `10.0.1.0/24`, `10.0.2.0/24` |
| `avalibilit_zones` | `ap-southeast-2a`, `ap-southeast-2b` |
| `cluster_version` | `1.36` |
| `node_instance_type` | `c7i-flex.large` |
| `desired_size` | `1` |
| `min_size` | `1` |
| `max_size` | `2` |

Override a variable with `terraform apply -var='cluster_name=your-cluster'` or an approved `*.tfvars.example`/variable file process.

### Connect to EKS

After provisioning:

```bash
aws eks update-kubeconfig --region ap-southeast-2 --name devops-task-manager
kubectl cluster-info
kubectl get nodes
```

## Kubernetes Deployment

### Namespace

The `prod` namespace enables:

- Restricted Pod Security enforce mode
- Restricted audit mode
- Restricted warning mode
- `production` and `devops-task-manager` labels

Create or update all manifests:

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/limitRange.yaml
kubectl apply -f k8s/Resource_Quota.yaml
kubectl apply -f k8s/frontend-deploy.yaml
kubectl apply -f k8s/frontend-service.yaml
```

Or apply the directory:

```bash
kubectl apply -f k8s/
```

### Frontend Deployment

The frontend Deployment has:

- Name: `frontend`
- Namespace: `prod`
- Replicas: 1
- Image: `kashifhm333/devops-task-manager-frontend:latest`
- Container port: `8080`
- Image pull policy: `IfNotPresent`
- Rolling update: no unavailable pods, one surge pod
- Run as non-root UID 101
- Runtime default seccomp profile
- All Linux capabilities dropped
- Privilege escalation disabled

Resource configuration:

| Type | CPU | Memory |
|---|---:|---:|
| Request | 100m | 256Mi |
| Limit | 250m | 256Mi |

Readiness and liveness probes call `/` on the named `http` port every 5 and 20 seconds respectively.

### Frontend Service

The Service has:

- Name: `frontend-service`
- Namespace: `prod`
- Type: `NodePort`
- Cluster port: `80`
- Target port: named `http`/container port `8080`
- Node port: `30080`

Access depends on node network reachability and firewall/security group configuration:

```text
http://<node-address>:30080
```

### Resource controls

`LimitRange/prod-default-limits` supplies:

- Default container CPU: `500m`
- Default container memory: `512Mi`
- Default CPU request: `100m`
- Default memory request: `128Mi`

`ResourceQuota/prod-quota` limits the namespace to:

- CPU requests: `1500m`
- Memory requests: `2560Mi`
- CPU limits: `2`
- Memory limits: `3Gi`
- Pods: `20`

No Ingress, backend Deployment, backend Service, ConfigMap, Kubernetes Secret, HPA, PDB, or NetworkPolicy manifest is present.

### Deployment verification

```bash
kubectl get namespace prod
kubectl get all -n prod
kubectl get deployment frontend -n prod
kubectl get pods -n prod
kubectl get service frontend-service -n prod
kubectl get limitrange -n prod
kubectl get resourcequota -n prod
kubectl describe deployment frontend -n prod
kubectl describe pod -n prod -l app=frontend
kubectl logs -n prod -l app=frontend
kubectl rollout status deployment/frontend -n prod
kubectl rollout history deployment/frontend -n prod
kubectl rollout restart deployment/frontend -n prod
```

### Remove the Kubernetes resources

```bash
kubectl delete -f k8s/frontend-service.yaml
kubectl delete -f k8s/frontend-deploy.yaml
kubectl delete -f k8s/Resource_Quota.yaml
kubectl delete -f k8s/limitRange.yaml
kubectl delete namespace prod
```

## Configuration and Secrets

### Backend environment variables

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `PORT` | No | `5000` | HTTP listen port |
| `NODE_ENV` | No | `development` | Runtime mode |
| `MONGODB_URI` | Yes | None | MongoDB Atlas connection URI |
| `JWT_SECRET` | Yes | None | JWT signing secret |
| `JWT_EXPIRES_IN` | No | `1d` | JWT lifetime |
| `CLIENT_URL` | No | `http://localhost:5173` | Comma-separated CORS origins |

`JWT_SECRET` must contain at least 32 characters when `NODE_ENV=production`.

### Frontend environment variables

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `VITE_API_URL` | Recommended | `http://localhost:5000/api` | Axios API base URL |

Vite exposes this value to the browser build. It must not contain a private secret.

### GitHub Actions secrets

- `GITHUB_TOKEN`
- `DOCKERHUB_USERNAME`
- `DOCKERHUB_TOKEN`

The workflow also uses `${{ github.sha }}` and repository-provided GitHub context.

### AWS authentication

Terraform authentication is not embedded in source files. Use an AWS CLI profile, environment-provided temporary credentials, or an AWS IAM role assigned to the execution environment.

### Secret storage

- `.gitignore` excludes environment files, private keys, credentials, Kubernetes kubeconfig files, Terraform state, and secret directories.
- No Kubernetes Secret object is implemented.
- No AWS Secrets Manager or external secret operator integration is implemented.
- Do not place MongoDB credentials, JWT secrets, Docker Hub tokens, AWS credentials, or kubeconfig data in Git.

## Testing and Verification

### Automated checks implemented

```bash
cd app/backend
npm run lint

cd ../frontend
npm run lint
npm run build
```

The backend package has no `test` script. The frontend package has no `test` script or test suite.

### Backend health

```bash
curl http://localhost:5000/
curl http://localhost:5000/api/health
```

A healthy response requires the Mongoose connection state to be `connected`. The health endpoint returns HTTP 503 when the database is disconnected or degraded.

### Docker verification

```bash
docker build -t devops-task-manager-backend:local ./app/backend
docker build -t devops-task-manager-frontend:local ./app/frontend
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
docker inspect --format '{{json .State.Health}}' task-manager-backend
docker inspect --format '{{json .State.Health}}' task-manager-frontend
```

### CI verification

- Confirm workflow runs appear under GitHub Actions.
- Push to `testing` to execute Gitleaks, lint, and SCA; Docker build remains disabled.
- Push to `main` to execute all jobs, including Docker Hub publishing.
- Review Gitleaks, npm audit, and ESLint job output.

### Terraform verification

```bash
cd terraform
terraform init
terraform fmt -check
terraform validate
terraform plan
```

Verify the AWS resources in the AWS Console or with AWS CLI after `terraform apply`.

### Kubernetes verification

```bash
kubectl get deployment,pod,service,limitrange,resourcequota -n prod
kubectl rollout status deployment/frontend -n prod
kubectl get endpoints -n prod frontend-service
kubectl logs -n prod -l app=frontend
```

Test the NodePort from a network location that can reach the worker node:

```bash
curl -I http://<node-address>:30080/
```

## Troubleshooting

### Backend fails to start

- Verify `MONGODB_URI` and `JWT_SECRET` are set.
- Confirm `NODE_ENV=production` and the JWT secret is at least 32 characters.
- Verify MongoDB Atlas network access and database credentials.
- Inspect `MONGODB_URI` formatting and Atlas cluster connectivity.

```bash
cd app/backend
npm start
```

### Frontend cannot reach the backend

- Confirm `VITE_API_URL` includes `/api`.
- Restart Vite after changing a Vite environment variable.
- Confirm `CLIENT_URL` matches the frontend origin.
- Confirm the backend is listening on port `5000`.
- Review browser CORS errors and ensure origin allowlisting is accurate.

### Docker backend health check fails

- Ensure the container starts on the same port used by `PORT`.
- Confirm MongoDB Atlas connects successfully.
- Verify `/api/health` is reachable on `127.0.0.1` inside the container.

### Docker frontend health check fails

- Ensure port `8080` is exposed and published.
- Confirm the Nginx process has started.
- Verify `http://127.0.0.1:8080/` is available inside the container.

### GitHub Actions: Docker push fails

- Verify `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` secrets.
- Confirm the Docker Hub token has permission to create and push to the target repositories.
- Confirm the workflow ran from `main`, because build is disabled for `testing`.

### GitHub Actions: lint or Gitleaks fails

- Run the relevant lint command locally.
- Review Gitleaks findings and remove or rotate exposed credentials.
- Rewrite Git history only if a secret has been committed; rotating the secret is required.

### Terraform initialization fails

- Run `terraform init -reconfigure` only after verifying the backend configuration.
- Confirm the AWS identity can access `devops-task-manager-s3-backend`.
- Confirm AWS region `ap-southeast-2` is available and policy allows bucket access.

### Terraform AWS authentication fails

```bash
aws sts get-caller-identity
```

Confirm the identity has permissions for VPC, IAM, EKS, EC2, and S3 operations. Do not place AWS credentials in Terraform variables or source files.

### Kubernetes Pod stuck in `CrashLoopBackOff`

```bash
kubectl describe pod -n prod -l app=frontend
kubectl logs -n prod -l app=frontend --previous
kubectl get events -n prod --sort-by='.lastTimestamp'
```

### Kubernetes `ImagePullBackOff`

- Verify the image name and tag.
- Confirm Docker Hub rate limits or connectivity.
- Confirm the image is public or add a Kubernetes image pull secret and reference it in the Deployment.
- The repository does not currently add an image pull secret.

### Kubernetes NodePort is unreachable

- Confirm the pod is running and ready.
- Confirm the Service points to port `8080`.
- Confirm security groups and network ACLs permit node port `30080`.
- Confirm the public node address is reachable from the client network.

### ResourceQuota or LimitRange failure

```bash
kubectl describe resourcequota prod-quota -n prod
kubectl describe limitrange prod-default-limits -n prod
kubectl get events -n prod --sort-by='.lastTimestamp'
```

Check namespace CPU, memory, and pod usage before reducing or resizing workload resources.

## Future Production Improvements

The following items are recommendations and are not implemented:

- Add backend Kubernetes Deployment and Service manifests.
- Add Kubernetes ConfigMaps and externally managed Secrets for backend configuration.
- Add an Ingress Controller, DNS, and TLS certificates.
- Deploy MongoDB backend infrastructure or use a managed/secured MongoDB architecture.
- Add a Docker image scanner such as Trivy and configure a vulnerability policy.
- Add Terraform and Kubernetes manifest policy scanning.
- Re-enable dependency audit as a blocking job when vulnerability thresholds are defined.
- Add unit, integration, API, and end-to-end test suites.
- Run `terraform fmt`, `validate`, and `plan` in CI.
- Add an infrastructure deployment stage with approvals and environment protections.
- Add Kubernetes automated deployment and rollback verification.
- Add Helm or Kustomize packaging.
- Add GitOps with Argo CD or Flux.
- Add centralized logging, metrics, dashboards, tracing, and alerting.
- Add S3 state locking with an appropriate lock mechanism.
- Add private subnets, NAT gateways, and a network architecture review.
- Add HPA, PDB, and workload-level topology controls.
- Add NetworkPolicies and least-privilege IAM policies.
- Add SBOM generation and dependency/container artifact attestation.
- Add secret rotation and centralized secret management.
- Add disaster recovery, backup, and cost monitoring policies.

## Author and Project Information

- **Author:** kashifhm333
- **Repository:** [https://github.com/kashifhm333/devops-task-manager](https://github.com/kashifhm333/devops-task-manager)
- **Project:** DevOps Task Manager / TaskFlow
- **License:** No license file is present in the repository.

The repository should not be represented as a fully production-certified deployment until the missing backend Kubernetes resources, ingress, secret management, tests, observability, and automated infrastructure deployment controls are added and independently validated.
