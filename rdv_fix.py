# Quick fix to test the endpoint replacement
# We need to change /api/rdv/doctor/today to /rdv/today
# The file to modify: RDV-Service/backend/app.py

old_route = "@app.route('/api/rdv/doctor/today', methods=['GET'])"
new_route = "@app.route('/rdv/today', methods=['GET'])"

print(f"Replace: {old_route}")
print(f"With: {new_route}")
