---
title: "k8s | aks debug"
date: 2026-02-09
author: GonzaloMB
tags: ["kubernetes", "aks", "debugging", "devops"]
summary: "A strict, ordered checklist for debugging Kubernetes on AKS: context, namespace, pods, services, ingress and logs."
---

This is a fast, practical cheat sheet for debugging basics in Kubernetes and AKS. It includes core concepts plus a strict, ordered flow to isolate issues quickly.

---

## Quick Concepts (Cluster, Namespace, Pod, Service, Ingress)

- **Cluster**: The full Kubernetes environment. Think of it as the logical “datacenter” where all resources live. In AKS, each cluster is its own managed control plane.
- **Namespace**: A logical partition inside a cluster. Use it to separate environments (dev, qa, prod), teams, or apps. A single cluster can host multiple namespaces.
- **Pod**: The smallest execution unit. A pod can run one or more containers that deploy and scale together.
- **Deployment**: Manages pod replicas and rolling updates. If a pod dies, the deployment creates a new one.
- **Service**: Exposes a stable endpoint for a set of pods and load‑balances traffic to them.
- **Ingress**: HTTP/HTTPS routing rules. Maps domains and paths to services.


```blueprint title="Where each check looks · numbers are sections below"
group 0,1 3x2 "cluster · 1.0 2.0"
group 0,1 3x2 "namespace · 3.0" inner
node client  0,0 "client" "api.example.com" actor
node ingress 0,1 "ingress" "7.0 · 8.0"
node svc     1,1 "service" "6.0"
node ep      2,1 "endpoints" "6.0"
node pod     2,2 "pod" "4.0 · 5.0" agent
node local   2,3 "localhost" "port-forward 9.0" actor
edge client -> ingress
edge ingress -> svc
edge svc -> ep
edge ep -> pod
edge local --> pod "bypasses ingress"
```

---

## 1. Check which cluster you are connected to

Show current context:

```bash
kubectl config current-context
```

List all contexts:

```bash
kubectl config get-contexts
```

Switch to another cluster/context:

```bash
kubectl config use-context <context-name>
```

---

## 2. Connect to an AKS cluster (if context does not exist)

Check current subscription:

```bash
az account show
```

Switch subscription:

```bash
az account set --subscription "<subscription-id-or-name>"
```

Download cluster credentials:

```bash
az aks get-credentials \
  -g <resource-group> \
  -n <cluster-name> \
  --overwrite-existing
```

---

## 3. Work with namespaces

List namespaces:

```bash
kubectl get ns
```

List pods in a namespace:

```bash
kubectl get pods -n <namespace>
```

Tip: If you always work in a specific namespace, set it on the current context:

```bash
kubectl config set-context --current --namespace=<namespace>
```

---

## 4. Inspect pods

List pods:

```bash
kubectl get pods -n <namespace>
```

Describe a pod:

```bash
kubectl describe pod <pod-name> -n <namespace>
```

---

## 5. View logs

Stream logs from a pod:

```bash
kubectl logs -f <pod-name> -n <namespace>
```

Stream logs from a deployment:

```bash
kubectl logs -f deployment/<deployment-name> -n <namespace>
```

If a pod has multiple containers:

```bash
kubectl logs -f <pod-name> -c <container-name> -n <namespace>
```

---

## 6. Check services

List services:

```bash
kubectl get svc -n <namespace>
```

Check endpoints (which pods a service points to):

```bash
kubectl get endpoints -n <namespace>
```

---

## 7. Check ingress rules (important for APIs)

List ingress:

```bash
kubectl get ingress -n <namespace>
```

Show ingress routing details:

```bash
kubectl describe ingress -n <namespace>
```

Look for:
- Paths
- Backend services
- Rewrite rules

These determine the real API URLs.

---

## 8. View ingress controller logs

Useful when requests are not reaching the backend:

```bash
kubectl logs -f <ingress-pod-name> -n <namespace>
```

---

## 9. Test a backend directly (very useful)

Forward a port from a pod:

```bash
kubectl port-forward pod/<pod-name> <local-port>:<container-port> -n <namespace>
```

Then test locally:

```bash
curl http://127.0.0.1:<local-port>
```

This bypasses ingress and networking issues.

---

## 10. Quick troubleshooting checklist

When something is not working, debug in this order:

1. Am I connected to the correct cluster?
2. Am I using the correct namespace?
3. Is the pod in `Running` state?
4. Does the service point to the pod?
5. Does ingress have the correct path?
6. Does the request reach ingress?
7. Does the request reach the backend?

---

## 11. Quick rule for debugging requests

If no logs appear:

- **Not in ingress logs** → request never reached the cluster.
- **In ingress logs but not backend** → routing issue.
- **In backend logs** → application issue.

This helps isolate problems quickly.
