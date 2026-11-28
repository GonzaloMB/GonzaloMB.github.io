---
title: "k8s | depuración en AKS"
summary: "Una checklist estricta y ordenada para depurar Kubernetes en AKS: contexto, namespace, pods, services, ingress y logs."
---

Una chuleta rápida y práctica con lo básico para depurar en Kubernetes y AKS. Incluye los conceptos clave y un flujo estricto y ordenado para aislar problemas rápido.

---

## Conceptos rápidos (Cluster, Namespace, Pod, Service, Ingress)

- **Cluster**: el entorno completo de Kubernetes. Piensa en él como el "datacenter" lógico donde viven todos los recursos. En AKS, cada cluster tiene su propio plano de control gestionado.
- **Namespace**: una partición lógica dentro del cluster. Sirve para separar entornos (dev, qa, prod), equipos o aplicaciones. Un mismo cluster puede alojar varios namespaces.
- **Pod**: la unidad de ejecución más pequeña. Un pod puede ejecutar uno o varios contenedores que se despliegan y escalan juntos.
- **Deployment**: gestiona las réplicas de pods y las actualizaciones progresivas. Si un pod muere, el deployment crea uno nuevo.
- **Service**: expone un endpoint estable para un conjunto de pods y balancea el tráfico entre ellos.
- **Ingress**: reglas de enrutado HTTP/HTTPS. Asocia dominios y rutas a services.

```blueprint title="Dónde mira cada comprobación · los números son las secciones"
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

## 1. Comprueba a qué cluster estás conectado

Muestra el contexto actual:

```bash
kubectl config current-context
```

Lista todos los contextos:

```bash
kubectl config get-contexts
```

Cambia a otro cluster/contexto:

```bash
kubectl config use-context <context-name>
```

---

## 2. Conéctate a un cluster de AKS (si el contexto no existe)

Comprueba la suscripción actual:

```bash
az account show
```

Cambia de suscripción:

```bash
az account set --subscription "<subscription-id-or-name>"
```

Descarga las credenciales del cluster:

```bash
az aks get-credentials \
  -g <resource-group> \
  -n <cluster-name> \
  --overwrite-existing
```

---

## 3. Trabaja con namespaces

Lista los namespaces:

```bash
kubectl get ns
```

Lista los pods de un namespace:

```bash
kubectl get pods -n <namespace>
```

Consejo: si siempre trabajas en el mismo namespace, fíjalo en el contexto actual:

```bash
kubectl config set-context --current --namespace=<namespace>
```

---

## 4. Inspecciona los pods

Lista los pods:

```bash
kubectl get pods -n <namespace>
```

Describe un pod:

```bash
kubectl describe pod <pod-name> -n <namespace>
```

---

## 5. Consulta los logs

Sigue en directo los logs de un pod:

```bash
kubectl logs -f <pod-name> -n <namespace>
```

Sigue en directo los logs de un deployment:

```bash
kubectl logs -f deployment/<deployment-name> -n <namespace>
```

Si un pod tiene varios contenedores:

```bash
kubectl logs -f <pod-name> -c <container-name> -n <namespace>
```

---

## 6. Revisa los services

Lista los services:

```bash
kubectl get svc -n <namespace>
```

Revisa los endpoints (a qué pods apunta un service):

```bash
kubectl get endpoints -n <namespace>
```

---

## 7. Revisa las reglas de ingress (importante para APIs)

Lista los ingress:

```bash
kubectl get ingress -n <namespace>
```

Muestra el detalle del enrutado del ingress:

```bash
kubectl describe ingress -n <namespace>
```

Fíjate en:
- Paths
- Services de backend
- Reglas de rewrite

Son las que determinan las URLs reales de la API.

---

## 8. Consulta los logs del ingress controller

Útil cuando las peticiones no llegan al backend:

```bash
kubectl logs -f <ingress-pod-name> -n <namespace>
```

---

## 9. Prueba un backend directamente (muy útil)

Redirige un puerto desde un pod:

```bash
kubectl port-forward pod/<pod-name> <local-port>:<container-port> -n <namespace>
```

Y prueba en local:

```bash
curl http://127.0.0.1:<local-port>
```

Así te saltas el ingress y cualquier problema de red.

---

## 10. Checklist rápida de resolución de problemas

Cuando algo no funcione, depura en este orden:

1. ¿Estoy conectado al cluster correcto?
2. ¿Estoy usando el namespace correcto?
3. ¿El pod está en estado `Running`?
4. ¿El service apunta al pod?
5. ¿El ingress tiene el path correcto?
6. ¿La petición llega al ingress?
7. ¿La petición llega al backend?

---

## 11. Regla rápida para depurar peticiones

Si no aparecen logs:

- **No está en los logs del ingress** → la petición nunca llegó al cluster.
- **Está en los logs del ingress pero no en el backend** → problema de enrutado.
- **Está en los logs del backend** → problema de la aplicación.

Esto ayuda a aislar los problemas rápidamente.
