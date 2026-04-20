import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

export default async function RootPage() {
  const { userId } = auth()
  if (!userId) redirect('/sign-in')

  const user = await currentUser()
  const role = user?.publicMetadata?.role as string | undefined

  if (role === 'founder') redirect('/founder/dashboard')
  if (role === 'investor') redirect('/investor/dashboard')
  redirect('/select-role')
}
