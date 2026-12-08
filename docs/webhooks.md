# Webhooks — Ebeno Research Platform

Recevez des notifications HTTP POST à chaque événement de la plateforme.

## Format de requête

```http
POST https://votre-endpoint.com/webhook
Content-Type: application/json
User-Agent: Ebeno Research Platform-Research-Webhook/1.0
X-Ebeno Research Platform-Research-Platform-Event: file.uploaded
X-Ebeno Research Platform-Research-Platform-Signature: sha256=<hmac_hex>
X-Ebeno Research Platform-Delivery: <unique_id>
X-Ebeno Research Platform-Attempt: 1
