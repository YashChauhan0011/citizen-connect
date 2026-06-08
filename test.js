fetch('http://localhost:3000/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'test', email: 'test2@test.com', password: 'pwd' })
})
.then(r => r.text())
.then(console.log)
.catch(console.error);
