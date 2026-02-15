'use client';

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    return (
        <html>
            <body>
                <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Critical Error</h2>
                    <p className="text-sm text-gray-500 mb-4">Application crashed.</p>
                    <button
                        onClick={() => reset()}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700"
                    >
                        Reload
                    </button>
                </div>
            </body>
        </html>
    );
}
