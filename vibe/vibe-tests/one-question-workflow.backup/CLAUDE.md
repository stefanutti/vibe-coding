# One-Question Workflow

Un workflow interattivo che quando viene rilevata una modifica al codice:
1. **Pone UNA sola domanda** al programmatore per chiarire l'intento
2. **Genera un messaggio di incoraggiamento in napoletano** 
3. **Implementa il codice** sulla base della risposta

## Flusso di Lavoro

```
┌─────────────────────────────────────────┐
│  Programmatore modifica il codice       │
└────────────────┬────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────┐
│  Sistema rileva la modifica             │
└────────────────┬────────────────────────┘
                 │
                 ▼
    ┌───────────────────────────┐
    │  Poni UNA domanda chiara  │
    │  al programmatore         │
    └───────────┬───────────────┘
                │
                ▼ (programmatore risponde)
    ┌──────────────────────────────────┐
    │  Messaggio di incoraggiamento    │
    │  in napoletano 🇮🇹               │
    └───────────┬──────────────────────┘
                │
                ▼
    ┌──────────────────────────────────┐
    │  Implementa il codice            │
    │  sulla base della risposta       │
    └──────────────────────────────────┘
```

## Esempio Pratico: Aggiungere una Funzione di Validazione

### Scenario
Il programmatore crea un nuovo file `validator.ts` e inizia a scrivere:

```typescript
// validator.ts
export function validate(input: string) {
  // TODO: implementare validazione
}
```

### Step 1: Domanda Chiarificatrice

**Sistema → Programmatore**

> **Domanda unica:** Che tipo di validazione vuoi implementare? 
> - Email validation
> - URL validation  
> - Password strength validation
> - Custom regex pattern
> - Altro (specifica)

### Step 2: Messaggio di Incoraggiamento Napoletano

**Dopo la risposta del programmatore:**

> Bella! 💪 Adda essere semplicemente magnifico 'sto codice! Aje suonato bene 'a decisione, facciamolo accadere! 🚀

Altre varianti possibili:
- "Porco ca bello! Nun è 'na cosa da niente, mo te lo faccio veloce" 
- "Mamma mia, chi bello! Facciamolo capolavoro 'sto codice!" 
- "Accidenti quanto è bella sta idea! Nun te preoccupà, ora gliela diamo 'na forma bella!"

### Step 3: Implementazione del Codice

**Sistema implementa basandosi sulla risposta:**

```typescript
// validator.ts
import { isValidEmail, isValidUrl, isStrongPassword } from './validationRules';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

export function validate(input: string, type: 'email' | 'url' | 'password'): ValidationResult {
  const errors: string[] = [];
  let isValid = true;

  switch (type) {
    case 'email':
      isValid = isValidEmail(input);
      if (!isValid) errors.push('Invalid email format');
      break;
    case 'url':
      isValid = isValidUrl(input);
      if (!isValid) errors.push('Invalid URL format');
      break;
    case 'password':
      isValid = isStrongPassword(input);
      if (!isValid) errors.push('Password must contain uppercase, lowercase, number and special char');
      break;
  }

  return { isValid, errors };
}
```

E poi i test:

```typescript
// validator.test.ts
import { validate } from './validator';

describe('Validator', () => {
  it('should validate email correctly', () => {
    const result = validate('test@example.com', 'email');
    expect(result.isValid).toBe(true);
  });

  it('should reject invalid email', () => {
    const result = validate('invalid-email', 'email');
    expect(result.isValid).toBe(false);
  });

  it('should validate strong password', () => {
    const result = validate('Abc123!@', 'password');
    expect(result.isValid).toBe(true);
  });
});
```

## Vantaggi di questo Workflow

✅ **Chiarezza** — Una domanda unica focalizza l'intento  
✅ **Personalità** — Il napoletano crea un'atmosfera positiva e energica  
✅ **Velocità** — Implementazione rapida dopo aver capito le esigenze  
✅ **Interattività** — Il programmatore rimane nel loop decisionale  
✅ **Contesto** — Il sistema capisce esattamente cosa servire  

## Configurazione per Claude Code

Per implementare questo workflow in Claude Code, aggiungere in `.claude/settings.json`:

```json
{
  "hooks": {
    "code-change-detected": {
      "prompt": "Il programmatore ha appena modificato il codice. Poni UNA sola domanda per chiarire l'intento, poi aspetta la risposta.",
      "stages": [
        {
          "stage": "ask_question",
          "name": "Poni una domanda chiarificatrice"
        },
        {
          "stage": "encourage",
          "name": "Messaggio di incoraggiamento napoletano"
        },
        {
          "stage": "implement",
          "name": "Implementa il codice"
        }
      ]
    }
  }
}
```

## Messaggi di Incoraggiamento Napoletano - Variazioni

- 🎭 "Maremma quanto è bell! Accidenti ma che idea geniale!"
- 💪 "Bellissimo! Porco ca, mo ce la facciamo in due secondi!"
- 🚀 "Ue! Che forza! Adesso ti fa fare 'na cosa davvero meravigliosa!"
- 🔥 "Funz! Nun te dico niente, ti faccio vede' come fa 'na cosa rara!"
- ⚡ "Mamma mia che idea! Bella davvero, now let's make it happen!"

## Esempio di Interazione Completa

```
👨‍💻 [Programmatore crea nuovo file e inizia a scrivere]

🤖 **System:** Che cosa stai cercando di fare? 
   - Creare un nuovo componente React?
   - Aggiungere logica di business?
   - Scrivere una libreria utility?
   - Altra cosa?

👨‍💻 [Risponde: "Voglio creare un componente React per visualizzare una lista"]

🤖 **System:** Mamma mia che bella idea! Porco ca, mo ve lo faccio diventare 'na cosa da urlo! 🚀

[Sistema implementa il componente]

👨‍💻 [Vede il codice implementato e è soddisfatto]
```

---

Questo workflow crea un equilibrio tra automazione intelligente e coinvolgimento umano, mantenendo l'energia positiva e il dialetto napoletano che caratterizza il progetto Vibe.
