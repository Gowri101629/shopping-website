import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

from .story import MANIFEST, build_multiverse_payload


@require_GET
def healthcheck(request):
    return JsonResponse({"status": "ok"})


@require_GET
def game_manifest(request):
    return JsonResponse(MANIFEST)


@csrf_exempt
@require_POST
def generate_multiverse(request):
    payload = json.loads(request.body or "{}")
    situation = (payload.get("situation") or "").strip()

    if not situation:
        return JsonResponse({"error": "Tell the engine what situation to explore."}, status=400)

    return JsonResponse(build_multiverse_payload(situation))
