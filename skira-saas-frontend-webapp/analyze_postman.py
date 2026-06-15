import json
import os

def extract_endpoints(item, prefix=""):
    endpoints = []

    if isinstance(item, dict):
        if 'name' in item and 'request' in item:
            # This is an endpoint
            request = item['request']
            method = request.get('method', 'UNKNOWN')
            url = request.get('url', {})

            if isinstance(url, dict):
                path = '/'.join(url.get('path', []))
            else:
                path = url

            endpoints.append({
                'name': item['name'],
                'method': method,
                'path': path,
                'category': prefix
            })
        elif 'item' in item:
            # This is a folder
            category = item.get('name', 'Unknown')
            for sub_item in item['item']:
                endpoints.extend(extract_endpoints(sub_item, category))
    elif isinstance(item, list):
        for sub_item in item:
            endpoints.extend(extract_endpoints(sub_item, prefix))

    return endpoints

# Read the Postman collection
file_path = 'Skira_API_Collection.postman_collection.json'
if os.path.exists(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        collection = json.load(f)

    # Extract all endpoints
    all_endpoints = extract_endpoints(collection.get('item', []))

    print(f"Total endpoints found: {len(all_endpoints)}")
    print("\n=== POSTMAN COLLECTION ENDPOINTS ===\n")

    # Group by category
    categories = {}
    for endpoint in all_endpoints:
        category = endpoint['category']
        if category not in categories:
            categories[category] = []
        categories[category].append(endpoint)

    # Print by category
    for category, endpoints in categories.items():
        print(f"📁 {category} ({len(endpoints)} endpoints)")
        for endpoint in endpoints:
            print(f"  {endpoint['method']} /{endpoint['path']} - {endpoint['name']}")
        print()
else:
    print(f"File {file_path} not found")
