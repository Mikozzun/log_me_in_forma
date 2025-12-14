import { http } from 'msw';

const mockUsers = {
  'user@example.com': {
    password: 'password123',
    secretCode: '123456'
  }
};

export const handlers = [
  http.post('/api/login', async ({ request }) => {
    try {
      const body = await request.json();
      console.log(body);
      
      const { username, password } = body;
      const user = mockUsers[username];
      
      console.log(user);
      
      if (!user || user.password !== password) {
        console.log('Authentication failed');
        return new Response(
          JSON.stringify({ error: 'Invalid credentials' }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        );
      }
      
      console.log('Authentication successful');
      return new Response(
        JSON.stringify({ success: true, requires2FA: true }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    } catch (error) {
      console.error('Error processing login request:', error);
      return new Response(
        JSON.stringify({ error: 'Server error' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }),
  
  http.post('/api/verify-2fa', async ({ request }) => {
    try {
      const body = await request.json();
      const { username, code } = body;
      const user = mockUsers[username];
      
      if (!user || user.secretCode !== code) {
        return new Response(
          JSON.stringify({ error: 'Invalid verification code' }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        );
      }
      
      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    } catch (error) {
      console.error(error);
      return new Response(
        JSON.stringify({ error: 'Server error' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }),
  
  http.post('/api/resend-code', async ({ request }) => {
    try {
      const body = await request.json();
      const { username } = body;
      const user = mockUsers[username];
      
      if (!user) {
        return new Response(
          JSON.stringify({ error: 'User not found' }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        );
      }
      
      return new Response(
        JSON.stringify({ success: true, code: user.secretCode }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    } catch (error) {
      console.error('Error processing resend code request:', error);
      return new Response(
        JSON.stringify({ error: 'Server error' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }
  })
];
