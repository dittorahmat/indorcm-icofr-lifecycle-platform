param(
  [Parameter(Mandatory = $true)]
  [string]$EnvName,

  [Parameter(Mandatory = $false)]
  [string]$WorkerUrl = ""
)

$ErrorActionPreference = "Stop"

$workerName = "icofr-$EnvName"
$bucketName = "icofr-$EnvName-documents"
$targetFile = "wrangler.$EnvName.jsonc"

if (-not $WorkerUrl) {
  $WorkerUrl = "https://$workerName.tech1solusi.workers.dev"
}

$config = @"
{
	"`$schema": "node_modules/wrangler/config-schema.json",
	"name": "$workerName",
	"main": "worker/index.ts",
	"compatibility_date": "2025-04-24",
	"compatibility_flags": ["nodejs_compat", "no_handle_cross_request_promise_resolution"],
	"assets": {
		"directory": "dist/client",
		"not_found_handling": "single-page-application",
		"run_worker_first": ["/api/*", "!/api/docs/*"]
	},
	"observability": {
		"enabled": true
	},
	"r2_buckets": [
		{
			"binding": "DOCUMENTS_BUCKET",
			"bucket_name": "$bucketName"
		}
	],
	"durable_objects": {
		"bindings": [
			{
				"name": "GlobalDurableObject",
				"class_name": "GlobalDurableObject"
			}
		]
	},
	"migrations": [
		{
			"tag": "v1",
			"new_sqlite_classes": [
				"GlobalDurableObject"
			]
		}
	],
	"vars": {
		"SKIP_LICENSE": "true",
		"BETTER_AUTH_URL": "$WorkerUrl",
		"TRUSTED_ORIGINS": "$WorkerUrl"
	}
}
"@

Set-Content -Path $targetFile -Value $config -Encoding UTF8
Write-Host "Created $targetFile (worker: $workerName, bucket: $bucketName, url: $WorkerUrl)"
