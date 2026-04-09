<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Hinweisportal | Setup</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
        body { font-family: 'Inter', sans-serif; }
    </style>
</head>
<body class="bg-gray-50 flex items-center justify-center min-h-screen p-6">

    <div class="max-w-md w-full bg-white rounded-xl shadow-lg p-8 border border-gray-100">

        <h1 class="text-2xl font-bold text-gray-900 text-center mb-2">Hinweisportal</h1>
        <p class="text-gray-500 text-center mb-8">Laravel & React Entwicklungsumgebung</p>

        <div class="space-y-6">
            <div class="bg-gray-900 rounded-lg p-4 relative group">
                <p class="text-xs font-mono text-gray-400 mb-2 uppercase tracking-widest">Befehl ausführen</p>
                <code class="text-green-400 font-mono text-sm">npm run dev</code>
            </div>

            <div class="text-sm text-gray-600 leading-relaxed">
                <p>Das Frontend wird über **Vite** bereitgestellt. Sobald der Server läuft, ist die Anwendung unter der folgenden Adresse erreichbar:</p>
            </div>

            <a href="http://localhost:5173" target="_blank"
               class="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition duration-200 shadow-md">
                Zum Frontend öffnen
            </a>
        </div>

        <footer class="mt-10 pt-6 border-t border-gray-100 text-center">
            <div class="flex items-center justify-center space-x-2 text-sm text-gray-400">
                <span class="relative flex h-2 w-2">
                    <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span class="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                <p>Warten auf Verbindung...</p>
            </div>
            <p class="mt-4 text-xs text-gray-400">
                Falls die Seite nicht lädt, prüfen Sie, ob der <br> React-Entwicklungsserver aktiv ist.
            </p>
        </footer>
    </div>

</body>
</html>
