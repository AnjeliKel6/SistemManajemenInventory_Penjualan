import axios from '@/lib/axios'

export async function login(email: string, password: string) {
    await axios.get('/sanctum/csrf-cookie')

    const response = await axios.post('/api/login', { email, password })
}
