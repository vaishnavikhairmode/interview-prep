import { useContext } from "react"
import { AuthContext } from "../auth.context"
import { register, login } from "../services/auth.api"

export const useAuth = () => {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider")
    }

    const handleRegister = async (credentials) => {
        // Keep registration's submit state local to the Register page. The
        // global loading flag is reserved for session restoration so GuestOnly
        // does not unmount the registration form during submission.
        return await register(credentials)
    }

    // No global loading flag here: the Login page tracks its own loading state,
    // so the page is never unmounted (which would clear the form).
    const handleLogin = async (credentials) => {
        const data = await login(credentials)
        if (data?.token) {
            context.setToken(data.token)
            context.setUser(data?.user ?? null)
        }
        return data
    }

    return { ...context, handleRegister, handleLogin }
}