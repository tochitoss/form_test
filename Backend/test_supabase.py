

from supabase import create_client

url = "https://zjyloiffnkoxbtuiukje.supabase.co"

key = "sb_publishable_6enG0T0EjzNN6c0FcDgyvw_3AmMYgMs"


supabase = create_client(url, key)

data = {
    "age": 25,
    "gender": "Female",
    "location": "Antipolo",
    "height": 165,
    "status": "FOR SCREENING"
}

response = (
    supabase
    .table("applicants")
    .insert(data)
    .execute()
)

print("Applicant inserted!")
print(response)