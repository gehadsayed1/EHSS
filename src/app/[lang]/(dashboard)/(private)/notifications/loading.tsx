export default function NotificationsLoading() {
  return (
    <div className='flex items-center justify-center min-h-[400px]'>
      <div className='flex flex-col items-center gap-4'>
        <div className='w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin' />
        <p className='text-textSecondary text-sm'>Loading notifications...</p>
      </div>
    </div>
  )
}
