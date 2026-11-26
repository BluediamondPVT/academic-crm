fetch("http://localhost:3001/api/leads/external", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": process.env.EXTERNAL_LEAD_API_KEY || "bdit_lead_ingest_sec_key_2026"
  },
  body: JSON.stringify({
    name: "Test Node",
    phoneNumber: "1122334455",
    email: "test@test.com",
    courseName: "BBA" 
  })
})
.then(async r => {
  console.log("Status:", r.status);
  const text = await r.text();
  console.log("Response text:", text);
})
.catch(err => console.error(err));
