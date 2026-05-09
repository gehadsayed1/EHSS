// Debug script for delete inspection API
// Run this in browser console to test the delete endpoint

async function testDeleteInspection(inspectionId) {
  try {
    console.log(`Testing delete inspection with ID: ${inspectionId}`);
    
    // Get current session token (you'll need to be logged in)
    const session = await fetch('/api/auth/session').then(res => res.json());
    
    if (!session?.accessToken) {
      console.error('No access token found. Please log in first.');
      return;
    }
    
    const response = await fetch(`/api/Inspections/${inspectionId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.accessToken}`
      }
    });
    
    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    
    if (response.ok) {
      console.log('✅ Delete successful');
      if (response.status === 204) {
        console.log('✅ No Content - Delete completed successfully');
      }
    } else {
      const errorText = await response.text();
      console.error('❌ Delete failed:', errorText);
    }
  } catch (error) {
    console.error('❌ Network error:', error);
  }
}

// Usage: Replace with actual inspection ID
// testDeleteInspection('your-inspection-id-here');

console.log('Delete inspection test function loaded. Use testDeleteInspection(id) to test.');
