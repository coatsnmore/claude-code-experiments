import './style.css'

const CONFIG = {
  OLLAMA_BASE_URL: import.meta.env.VITE_OLLAMA_URL || 'http://localhost:11434',
  DEFAULT_MODEL: import.meta.env.VITE_DEFAULT_MODEL || 'llama2:7b',
  REQUEST_TIMEOUT: parseInt(import.meta.env.VITE_REQUEST_TIMEOUT) || 30000,
  APP_NAME: import.meta.env.VITE_APP_NAME || 'D&D 5e Character Generator',
  APP_VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0'
}

const races = [
  'Human', 'Elf', 'Dwarf', 'Halfling', 'Dragonborn', 'Gnome', 
  'Half-Elf', 'Half-Orc', 'Tiefling'
]

const classes = [
  'Barbarian', 'Bard', 'Cleric', 'Druid', 'Fighter', 'Monk',
  'Paladin', 'Ranger', 'Rogue', 'Sorcerer', 'Warlock', 'Wizard'
]

const alignments = [
  'Lawful Good', 'Neutral Good', 'Chaotic Good',
  'Lawful Neutral', 'True Neutral', 'Chaotic Neutral',
  'Lawful Evil', 'Neutral Evil', 'Chaotic Evil'
]

let currentCharacter = null
let availableModels = []

document.querySelector('#app').innerHTML = `
  <div class="container">
    <header>
      <h1>${CONFIG.APP_NAME}</h1>
      <p>Generate your D&D character with AI assistance</p>
    </header>
    
    <main>
      <form id="character-form" class="character-form">
        <div class="form-group">
          <label for="race">Race:</label>
          <select id="race" name="race" required>
            <option value="">Select a race</option>
            ${races.map(race => `<option value="${race}">${race}</option>`).join('')}
          </select>
        </div>
        
        <div class="form-group">
          <label for="class">Class:</label>
          <select id="class" name="class" required>
            <option value="">Select a class</option>
            ${classes.map(cls => `<option value="${cls}">${cls}</option>`).join('')}
          </select>
        </div>
        
        <div class="form-group">
          <label for="alignment">Alignment:</label>
          <select id="alignment" name="alignment" required>
            <option value="">Select an alignment</option>
            ${alignments.map(alignment => `<option value="${alignment}">${alignment}</option>`).join('')}
          </select>
        </div>
        
        <div class="form-group">
          <label for="model">AI Model:</label>
          <select id="model" name="model" required>
            <option value="">Loading models...</option>
          </select>
        </div>
        
        <button type="submit" id="generate-btn">Generate Character</button>
      </form>
      
      <div id="loading" class="loading hidden">
        <div class="spinner"></div>
        <p>Generating your character...</p>
      </div>
      
      <div id="character-sheet" class="character-sheet hidden">
        <h2>Your Character</h2>
        <div id="character-content"></div>
        <button id="new-character-btn" class="secondary-btn">Generate New Character</button>
      </div>
    </main>
  </div>
`

async function fetchAvailableModels() {
  try {
    const response = await fetch(`${CONFIG.OLLAMA_BASE_URL}/api/tags`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch models: ${response.status}`)
    }

    const data = await response.json()
    return data.models.map(model => model.name)
  } catch (error) {
    console.error('Error fetching models:', error)
    return [CONFIG.DEFAULT_MODEL] // fallback to configured default
  }
}

async function generateCharacter(race, characterClass, alignment, model) {
  const prompt = `Generate a complete D&D 5e (2014) character with the following requirements:
- Race: ${race}
- Class: ${characterClass}
- Alignment: ${alignment}

Please provide:
1. Character Name (appropriate for the race)
2. Level 1 stats (STR, DEX, CON, INT, WIS, CHA) using standard array or point buy
3. Hit Points
4. Armor Class
5. Proficiency Bonus (+2 for level 1)
6. Saving Throw Proficiencies
7. Skill Proficiencies
8. Equipment (starting equipment for the class)
9. Background (choose an appropriate one)
10. Brief character description/personality traits

Format the response as a clean, readable character sheet. Use proper D&D 5e rules and be specific with numbers and details.`

  const startTime = performance.now()
  
  try {
    const response = await fetch(`${CONFIG.OLLAMA_BASE_URL}/api/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model,
        prompt: prompt,
        stream: false
      })
    })

    if (!response.ok) {
      throw new Error(`Ollama request failed: ${response.status}`)
    }

    const data = await response.json()
    const endTime = performance.now()
    
    const generationTime = (endTime - startTime) / 1000 // Convert to seconds
    const tokensGenerated = data.eval_count || 0
    const tokensPerSecond = tokensGenerated > 0 ? (tokensGenerated / generationTime).toFixed(1) : 0
    
    return {
      content: data.response,
      metrics: {
        generationTime: generationTime.toFixed(2),
        tokensGenerated,
        tokensPerSecond,
        model: model
      }
    }
  } catch (error) {
    console.error('Error generating character:', error)
    throw error
  }
}

function showLoading() {
  document.getElementById('character-form').classList.add('hidden')
  document.getElementById('character-sheet').classList.add('hidden')
  document.getElementById('loading').classList.remove('hidden')
}

function showCharacterSheet(characterResult) {
  document.getElementById('loading').classList.add('hidden')
  document.getElementById('character-sheet').classList.remove('hidden')
  
  const metricsHtml = characterResult.metrics ? `
    <div class="performance-metrics">
      <h3>Performance Metrics</h3>
      <div class="metrics-grid">
        <div class="metric">
          <span class="metric-label">Generation Time:</span>
          <span class="metric-value">${characterResult.metrics.generationTime}s</span>
        </div>
        <div class="metric">
          <span class="metric-label">Tokens Generated:</span>
          <span class="metric-value">${characterResult.metrics.tokensGenerated}</span>
        </div>
        <div class="metric">
          <span class="metric-label">Speed:</span>
          <span class="metric-value">${characterResult.metrics.tokensPerSecond} tokens/s</span>
        </div>
        <div class="metric">
          <span class="metric-label">Model:</span>
          <span class="metric-value">${characterResult.metrics.model}</span>
        </div>
      </div>
    </div>
  ` : ''
  
  document.getElementById('character-content').innerHTML = `
    <pre>${characterResult.content || characterResult}</pre>
    ${metricsHtml}
  `
}

function showForm() {
  document.getElementById('character-sheet').classList.add('hidden')
  document.getElementById('character-form').classList.remove('hidden')
}

function showError(message) {
  document.getElementById('loading').classList.add('hidden')
  document.getElementById('character-content').innerHTML = `
    <div class="error">
      <h3>Error</h3>
      <p>${message}</p>
      <p>Make sure Ollama is running on ${CONFIG.OLLAMA_BASE_URL} with a model installed.</p>
    </div>
  `
  document.getElementById('character-sheet').classList.remove('hidden')
}

document.getElementById('character-form').addEventListener('submit', async (e) => {
  e.preventDefault()
  
  const formData = new FormData(e.target)
  const race = formData.get('race')
  const characterClass = formData.get('class')
  const alignment = formData.get('alignment')
  const model = formData.get('model')
  
  showLoading()
  
  try {
    const characterResult = await generateCharacter(race, characterClass, alignment, model)
    currentCharacter = { race, characterClass, alignment, model, data: characterResult }
    showCharacterSheet(characterResult)
  } catch (error) {
    showError(error.message)
  }
})

document.getElementById('new-character-btn').addEventListener('click', () => {
  showForm()
  document.getElementById('character-form').reset()
})

async function initializeModels() {
  const modelSelect = document.getElementById('model')
  
  try {
    availableModels = await fetchAvailableModels()
    
    modelSelect.innerHTML = '<option value="">Select a model</option>' +
      availableModels.map(model => `<option value="${model}">${model}</option>`).join('')
    
    // Auto-select first model if only one available
    if (availableModels.length === 1) {
      modelSelect.value = availableModels[0]
    }
  } catch (error) {
    modelSelect.innerHTML = '<option value="">Error loading models</option>'
    console.error('Failed to initialize models:', error)
  }
}

// Initialize models on page load
initializeModels()

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered: ', registration)
      })
      .catch((registrationError) => {
        console.log('SW registration failed: ', registrationError)
      })
  })
}