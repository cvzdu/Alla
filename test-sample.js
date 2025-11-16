// Sample code with various issues for testing
const apiKey = "sk-1234567890abcdef"; // Hardcoded API key

function processData(data) {
  var result = eval(data); // Using eval and var

  if (result == "success") { // Using ==
    console.log("Processing complete");
    document.getElementById('output').innerHTML = result; // XSS vulnerability
  }

  // Complex function with high cyclomatic complexity
  if (data.type == 'A') {
    if (data.value > 10) {
      if (data.status === 'active') {
        if (data.user && data.user.role === 'admin') {
          if (data.permissions.includes('write')) {
            if (data.timestamp > Date.now() - 86400000) {
              if (data.verified) {
                return true;
              }
            }
          }
        }
      }
    }
  }

  return false;
}

async function fetchData(url) {
  const response = await fetch(url); // No error handling
  return response.json();
}

fetch('api/data')
  .then(res => res.json()); // No .catch()

const password = "admin123"; // Hardcoded password
