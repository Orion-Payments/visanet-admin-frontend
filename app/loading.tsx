export default function Loading() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-12">
      <div className="relative flex h-16 w-16 mb-4">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-20"></span>
        <span className="relative inline-flex rounded-full h-16 w-16 bg-primary items-center justify-center">
          <svg className="w-8 h-8 text-white animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </span>
      </div>
      <h2 className="text-xl font-semibold text-outline">Carregando Dados...</h2>
      <p className="text-on-surface-variant mt-2">Conectando ao simulador VisaNet</p>
    </div>
  );
}
