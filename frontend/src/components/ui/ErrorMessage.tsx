export default function ErrorMessage({ message }: { message?: string }) {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="text-center">
        <p className="text-sm font-medium text-red-600">Something went wrong</p>
        <p className="text-xs text-gray-400 mt-1">{message ?? 'Please try again later.'}</p>
      </div>
    </div>
  );
}