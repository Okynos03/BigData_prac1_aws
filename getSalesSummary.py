import json
import boto3
from decimal import Decimal

dynamodb = boto3.resource("dynamodb")
sales_table = dynamodb.Table("sales_summary")

# Helper para convertir Decimal → float (DynamoDB usa Decimal)
def _decimal_to_float(obj):
    if isinstance(obj, list):
        return [_decimal_to_float(o) for o in obj]
    if isinstance(obj, dict):
        return {k: _decimal_to_float(v) for k, v in obj.items()}
    if isinstance(obj, Decimal):
        return float(obj)
    return obj


def lambda_handler(event, context):
    resp = sales_table.scan()
    items = _decimal_to_float(resp.get("Items", []))

    return {
        "statusCode": 200,
        "headers": {
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*",
        },
        "body": json.dumps(items),
    }
