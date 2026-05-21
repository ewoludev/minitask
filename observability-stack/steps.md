## 1 - Dodaj observability stack do swojej aplikacji i uruchom

- `cd observability-stack`
- `docker compose up -d`
- `docker compose ps`


## 2 - Start stacku

- `cd observability-stack`
- `docker compose up -d`
- `docker compose ps`


## 3 - Weryfikacja stacku

- `http://localhost:3000`
- Login `admin/admin`, zmiana hasła
- Connections -> Data sources
- Prometheus, Loki, Tempo - zielony "Save and test"


## 4 - Prompt do agenta

- Cel: drugi plik overlay
- `compose.observability.yaml`
- Mówisz agentowi: zacznij od planu, nie od edycji

## 5 - Co powinno być w overlayu

- Sieć `observability` jako `external: true`
- Label `observability.app: <nazwa_serwisu>`
- ENV-y OTel: traces, metrics, logs
- Ekspozycja portu metryk (9464)

## 6 - Uruchomienie z overlayem

- `docker compose -f compose.yaml -f compose.override.yaml -f compose.observability.yaml up -d`
- Kontener appki w sieci `observability`

## 7 - Tracing przestaje lecieć do stdout

- `docker logs app | tail`
- Zamiast wielolinijkowych JSON-ów spanów - normalne logi aplikacji
- Spany są wysyłane do `tempo:4318`