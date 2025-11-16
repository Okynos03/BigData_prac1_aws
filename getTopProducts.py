import json
import boto3
from decimal import Decimal
from boto3.dynamodb.conditions import Key

dynamodb = boto3.resource("dynamodb")
top_table = dynamodb.Table("top_products_by_region")

# Helper para convertir Decimal → float
def _decimal_to_float(obj):
    if isinstance(obj, list):
        return [_decimal_to_float(o) for o in obj]
    if isinstance(obj, dict):
        return {k: _decimal_to_float(v) for k, v in obj.items()}
    if isinstance(obj, Decimal):
        return float(obj)
    return obj


def lambda_handler(event, context):
    params = event.get("queryStringParameters") or {}
    region = params.get("region")

    # Si mandan region= algo → usar QUERY
    if region:
        resp = top_table.query(
            KeyConditionExpression=Key("region").eq(region)
        )
    else:
        resp = top_table.scan()

    items = _decimal_to_float(resp.get("Items", []))

    return {
        "statusCode": 200,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
        },
        "body": json.dumps(items),
    }
