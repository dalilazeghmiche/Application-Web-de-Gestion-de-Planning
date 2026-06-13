
// src/services/apiService.js
// Service centralisé qui gère toutes les communications
// entre le frontend React et le backend PHP (MariaDB).


//Charger le planning depuis MariaDB
//Sauvegarder le planning en base
//Uploader un fichier CSV
// URL de base de l'API PHP (serveur local Apache / XAMPP)
const API_BASE = 'http://localhost:8090/voeuxweb';

/**
 * Charge le dernier planning depuis la base de données.
 * Retourne le contenu CSV brut sous forme de string,
 * ou null si aucun planning n'est encore en base.
 */
export async function loadPlanningFromDB() {
  try {
    // Appel GET vers le backend
    const response = await fetch(`${API_BASE}/get_data.php`);
     // Vérifie si la réponse HTTP est correcte (200 OK)
    if (!response.ok) {
      throw new Error(`Erreur HTTP : ${response.status}`);
    }

    const result = await response.json();

    if (result.status === 'error') {
      // Pas encore de données en base = normal au premier lancement
      if (result.message?.includes('Aucun fichier CSV')) {
        console.info('Aucun planning en base, utilisation des données locales.');
        return null;
      }
      throw new Error(result.message);
    }

    // result.data est un objet { S1: { UE: [...horaires] }, S2: {...} }
    return result.data;

  } catch (error) {
    console.error('Erreur lors du chargement depuis la DB :', error);
    return null; // On continue avec les données locales si la DB est inaccessible
  }
}

/**
 * Sauvegarde le planning dans la base de données.
 * @param {string} csvContent - Le contenu CSV à sauvegarder
 * @returns {Promise<boolean>} true si succès, false sinon
 */
export async function savePlanningToDB(csvContent) {
  try {
    const response = await fetch(`${API_BASE}/save_planning.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ csv_content: csvContent }),
    });

    if (!response.ok) {
      throw new Error(`Erreur HTTP : ${response.status}`);
    }

    const result = await response.json();

    if (result.status === 'success') {
      console.info('Planning sauvegardé en base (id:', result.id, ')');
      return true;
    } else {
      throw new Error(result.message);
    }

  } catch (error) {
    console.error('Erreur lors de la sauvegarde en DB :', error);
    return false;
  }
}

/**
 * Upload un fichier CSV directement (utilise l'endpoint upload.php du prof)
 * @param {File} file - L'objet File à uploader
 */
export async function uploadCSVFile(file) {
  try {
    const formData = new FormData();
    formData.append('csv_file', file);

    const response = await fetch(`${API_BASE}/upload.php`, {
      method: 'POST',
      body: formData,
    });

    const result = await response.json();
    return result;

  } catch (error) {
    console.error('Erreur lors de l\'upload :', error);
    return { status: 'error', message: error.message };
  }
}