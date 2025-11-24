"use client";
import { useState, useEffect } from 'react';
import * as tf from '@tensorflow/tfjs';
// Importamos los tipos necesarios
import { GraphModel, LayersModel } from '@tensorflow/tfjs'; 

// Definimos el tipo de estado para el modelo. Ya que el conversor genera un GraphModel, lo usamos.
type ModeloTipo = GraphModel | null;

export default function Calculadora() {
  // Inicializamos el estado con el tipo GraphModel o null
  const [modeloActual, setModeloActual] = useState<ModeloTipo>(null);
  const [operacion, setOperacion] = useState('suma'); // 'suma' o 'resta'
  const [valA, setValA] = useState('');
  const [valB, setValB] = useState('');
  const [resultado, setResultado] = useState<string | null>(null);
  const [estadoCarga, setEstadoCarga] = useState('Cargando IA...'); // Estado para mostrar la carga

  // Cargar el modelo cuando cambia la operación
  useEffect(() => {
    async function cambiarModelo() {
      setModeloActual(null); // Resetear mientras carga
      setResultado(null);
      setEstadoCarga(`Cargando modelo de ${operacion}...`);
      
      // La ruta es relativa a la carpeta 'public'
      const path = operacion === 'suma' 
        ? '/modelo_suma/model.json' 
        : '/modelo_resta/model.json';
      
      try {
        // --- CORRECCIÓN CLAVE ---
        // Cambiamos a loadGraphModel para coincidir con el formato generado por el conversor.
        const m = await tf.loadGraphModel(path); 
        
        setModeloActual(m);
        setEstadoCarga(`Modelo de ${operacion} listo.`);
        console.log(`Modelo de ${operacion} cargado`);
      } catch (err) {
        setEstadoCarga(`Error al cargar modelo de ${operacion}.`);
        console.error("Error cargando el modelo:", err);
      }
    }
    cambiarModelo();
  }, [operacion]); // Se ejecuta cada vez que 'operacion' cambia

  const calcular = async () => {
    if (!modeloActual || valA === '' || valB === '') return;

    // TENSORFLOW.JS: Crear tensor de entrada [1, 2]
    const input = tf.tensor2d([[parseFloat(valA), parseFloat(valB)]]);
    
    // El modelo.predict() funciona igual para GraphModel y LayersModel
    const prediccion = modeloActual.predict(input) as tf.Tensor;
    const data = await prediccion.data();
    
    setResultado(data[0].toFixed(2));
    
    // Limpiar memoria
    input.dispose();
    prediccion.dispose();
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center text-white p-4">
        <div className="bg-gray-800 p-8 rounded-xl shadow-2xl w-full max-w-lg border border-gray-700">
            <h1 className="text-3xl font-bold mb-4 text-blue-400 text-center">Calculadora Neuronal</h1>
            <p className="text-sm text-gray-400 mb-6 text-center">{estadoCarga}</p>

            {/* Selector de Operación */}
            <div className="mb-6">
                <label className="block text-gray-300 mb-2">Seleccionar Operación</label>
                <select
                    value={operacion}
                    onChange={(e) => setOperacion(e.target.value)}
                    className="w-full p-3 rounded bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                >
                    <option value="suma">Suma (A + B)</option>
                    <option value="resta">Resta (A - B)</option>
                </select>
            </div>
            
            {/* Campos de entrada */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                    <label className="block text-gray-300 mb-2">Número A</label>
                    <input
                        type="number"
                        value={valA}
                        onChange={(e) => setValA(e.target.value)}
                        placeholder="Valor A"
                        className="w-full p-3 rounded bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
                <div>
                    <label className="block text-gray-300 mb-2">Número B</label>
                    <input
                        type="number"
                        value={valB}
                        onChange={(e) => setValB(e.target.value)}
                        placeholder="Valor B"
                        className="w-full p-3 rounded bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                </div>
            </div>

            <button
                onClick={calcular}
                disabled={!modeloActual || valA === '' || valB === ''}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-3 rounded transition-all"
            >
                Calcular ({operacion.toUpperCase()})
            </button>

            {/* Resultado */}
            {resultado !== null && (
                <div className="mt-6 text-center p-4 bg-gray-700 rounded-lg border border-gray-600">
                    <p className="text-gray-400 text-sm uppercase tracking-wider">Predicción de la IA</p>
                    <p className="text-5xl font-bold text-white mt-2">
                        {operacion === 'suma' ? '+' : '-'} {resultado}
                    </p>
                </div>
            )}
        </div>
    </div>
  );
}