---
title: "k8s | AKS 디버깅"
summary: "AKS에서 Kubernetes를 디버깅하는 엄격한 순서의 체크리스트: 컨텍스트, 네임스페이스, 파드, 서비스, 인그레스, 로그."
---

Kubernetes와 AKS에서 디버깅의 기본을 빠르게 훑는 실전 치트시트입니다. 핵심 개념과 함께, 문제를 빠르게 좁혀 가는 엄격한 순서의 흐름을 담았습니다.

---

## 핵심 개념 (Cluster, Namespace, Pod, Service, Ingress)

- **Cluster**: Kubernetes 환경 전체입니다. 모든 리소스가 존재하는 논리적인 "데이터센터"라고 생각하면 됩니다. AKS에서는 클러스터마다 관리형 컨트롤 플레인이 따로 있습니다.
- **Namespace**: 클러스터 안의 논리적 구획입니다. 환경(dev, qa, prod), 팀, 애플리케이션을 나누는 데 씁니다. 하나의 클러스터에 여러 네임스페이스를 둘 수 있습니다.
- **Pod**: 가장 작은 실행 단위입니다. 파드 하나에서 함께 배포되고 확장되는 컨테이너를 하나 이상 실행할 수 있습니다.
- **Deployment**: 파드 레플리카와 롤링 업데이트를 관리합니다. 파드가 죽으면 디플로이먼트가 새 파드를 만듭니다.
- **Service**: 파드 집합에 안정적인 엔드포인트를 제공하고 트래픽을 부하 분산합니다.
- **Ingress**: HTTP/HTTPS 라우팅 규칙입니다. 도메인과 경로를 서비스에 연결합니다.

```blueprint title="각 점검이 보는 곳 · 숫자는 아래 섹션"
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

## 1. 어떤 클러스터에 연결되어 있는지 확인

현재 컨텍스트 보기:

```bash
kubectl config current-context
```

모든 컨텍스트 나열:

```bash
kubectl config get-contexts
```

다른 클러스터/컨텍스트로 전환:

```bash
kubectl config use-context <context-name>
```

---

## 2. AKS 클러스터에 연결 (컨텍스트가 없을 때)

현재 구독 확인:

```bash
az account show
```

구독 전환:

```bash
az account set --subscription "<subscription-id-or-name>"
```

클러스터 자격 증명 내려받기:

```bash
az aks get-credentials \
  -g <resource-group> \
  -n <cluster-name> \
  --overwrite-existing
```

---

## 3. 네임스페이스 다루기

네임스페이스 나열:

```bash
kubectl get ns
```

네임스페이스의 파드 나열:

```bash
kubectl get pods -n <namespace>
```

팁: 항상 같은 네임스페이스에서 작업한다면 현재 컨텍스트에 지정해 두세요.

```bash
kubectl config set-context --current --namespace=<namespace>
```

---

## 4. 파드 살펴보기

파드 나열:

```bash
kubectl get pods -n <namespace>
```

파드 상세 정보:

```bash
kubectl describe pod <pod-name> -n <namespace>
```

---

## 5. 로그 보기

파드 로그 실시간으로 보기:

```bash
kubectl logs -f <pod-name> -n <namespace>
```

디플로이먼트 로그 실시간으로 보기:

```bash
kubectl logs -f deployment/<deployment-name> -n <namespace>
```

파드에 컨테이너가 여러 개일 때:

```bash
kubectl logs -f <pod-name> -c <container-name> -n <namespace>
```

---

## 6. 서비스 확인

서비스 나열:

```bash
kubectl get svc -n <namespace>
```

엔드포인트 확인 (서비스가 어떤 파드를 가리키는지):

```bash
kubectl get endpoints -n <namespace>
```

---

## 7. 인그레스 규칙 확인 (API에서 중요)

인그레스 나열:

```bash
kubectl get ingress -n <namespace>
```

인그레스 라우팅 상세 보기:

```bash
kubectl describe ingress -n <namespace>
```

확인할 것:
- 경로(Paths)
- 백엔드 서비스
- Rewrite 규칙

이것들이 실제 API URL을 결정합니다.

---

## 8. 인그레스 컨트롤러 로그 보기

요청이 백엔드까지 오지 않을 때 유용합니다.

```bash
kubectl logs -f <ingress-pod-name> -n <namespace>
```

---

## 9. 백엔드를 직접 테스트 (매우 유용)

파드에서 포트 포워딩:

```bash
kubectl port-forward pod/<pod-name> <local-port>:<container-port> -n <namespace>
```

그다음 로컬에서 테스트:

```bash
curl http://127.0.0.1:<local-port>
```

이렇게 하면 인그레스와 네트워크 문제를 건너뛸 수 있습니다.

---

## 10. 빠른 문제 해결 체크리스트

무언가 동작하지 않으면 이 순서대로 디버깅하세요.

1. 올바른 클러스터에 연결되어 있나?
2. 올바른 네임스페이스를 쓰고 있나?
3. 파드가 `Running` 상태인가?
4. 서비스가 파드를 가리키고 있나?
5. 인그레스 경로가 올바른가?
6. 요청이 인그레스까지 도달하나?
7. 요청이 백엔드까지 도달하나?

---

## 11. 요청 디버깅을 위한 빠른 규칙

로그가 보이지 않는다면:

- **인그레스 로그에 없음** → 요청이 클러스터에 도달하지 않았습니다.
- **인그레스 로그에는 있지만 백엔드에는 없음** → 라우팅 문제입니다.
- **백엔드 로그에 있음** → 애플리케이션 문제입니다.

이 규칙으로 문제를 빠르게 좁힐 수 있습니다.
