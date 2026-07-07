# CalPal - AI-Powered Calorie Tracker (Indian Cuisine Focus)

Often, people struggle to track their calorie and macronutrient intake daily. **CalPal** is a premium, client-side web application designed to eliminate logging friction. Users can simply input what they ate in natural, freestyle language, and an AI agent parses the text, extracts the dishes, estimates weight portions, and logs the corresponding calories and macros.

CalPal is customized with **Indian eating habits, dishes, portion sizes (like *katoris* and *chapatis*), and traditional diet presets** to make calorie tracking seamless for Indian users.

---

## App Interface Preview

![CalPal App UI Preview](calpal_preview.png)

---

## Key Features

1. **Freestyle AI Food Logger**: 
   - Parse inputs like *"2 butter roti with a bowl of dal tadka and cucumber salad"* or *"1 plate chicken biryani with raita"*.
   - Review and adjust parsed item calories and macros before final logging.
2. **Indian Cuisine Database**: Built-in rules and high-fidelity mock database support for popular Indian foods: Poha, Upma, Chole Bhature, Samosas, Masala Dosa, Chai, Low-fat Paneer, Curry, Egg Bhurji, and Aloo Paratha.
3. **SVG Interactive Analytics**: 
   - Primary Calorie progress ring.
   - Three macro rings for Protein, Carbs, and Fats.
   - Animated SVG Weekly trends bar chart showing calorie or macro progress over the past 7 days.
4. **AI Nutrition Coach Chatbot**: Talk to the CalPal AI Coach for meal plans, high-protein vegetarian alternatives (soya chunks, paneer, sattu, greek yogurt), and traditional recipes.
5. **Recipe & Dish Analyzer**: Analyze custom recipes, compute per-serving macros, and save them to a recipe book.
6. **Water & Caffeine Trackers**: Dynamic trackers with animations and limit warnings (e.g., alert at >400mg caffeine).
7. **Nutritional Settings**: Choose diet strategy presets (Balanced, Keto, High-Protein, Vegan) or configure custom targets.
8. **100% Client-Side & Private**: All data is stored in the browser's `localStorage`. Support for importing/exporting database backups as JSON.

---

## Technical Architecture & Workflows

### 1. AI Logging Workflow
The flowchart below illustrates how CalPal parses freestyle text and updates tracking parameters:

```mermaid
graph TD
    A[User inputs freestyle text] --> B{Gemini API Key entered?}
    B -- Yes --> C[Call Gemini API with structured JSON Schema response]
    B -- No --> D[Trigger local keyword rule-based mock database parser]
    C --> E[Populate editable review drawer with parsed items, weights, and macros]
    D --> E
    E --> F[User adjusts calorie weighting or removes items]
    F --> G[Confirm log & select Meal Type: Breakfast, Lunch, Dinner, Snack]
    G --> H[Update localStorage history state]
    H --> I[Animate & redraw circular SVG rings, trend charts, and timeline logs]
```

### 2. AI Nutrition Coach Chat Workflow
The chatbot workflow handles user prompts dynamically:

```mermaid
graph TD
    A[User enters chat message] --> B[Append outgoing bubble to chat screen]
    B --> C[Show typing spinner]
    C --> D{Gemini API Key entered?}
    D -- Yes --> E[Call Gemini API with conversation history context and Indian nutrition system prompts]
    D -- No --> F[Parse keywords and match against local Indian diet advice engine]
    E --> G[Receive formatted Markdown response]
    F --> G
    G --> H[Remove typing spinner]
    H --> I[Render markdown tags to HTML and append incoming coach bubble]
    I --> J[Scroll chat container to bottom]
```

---

## Getting Started

### 1. Run the Local Web Server
CalPal is a zero-dependency application. You don't need Node.js or Python to run it locally. Simply run the native PowerShell script to spin up a local server:

```powershell
powershell -ExecutionPolicy Bypass -File .\server.ps1
```

Once running, navigate to:
👉 **[http://localhost:8000/](http://localhost:8000/)**

### 2. Enable Live AI (Google Gemini API)
By default, CalPal runs in a highly capable **Demo Mode** using a local rules-based simulation. To activate live, real-time AI parsing and the health chatbot:
1. Open the application and click **Settings** (bottom-left gear icon).
2. Enter your Google AI Studio API key (starts with `AIzaSy...`).
3. Click **Apply Settings**. The status indicator will turn green and read **Live API Mode**.

---

## File Structure

```text
├── index.html       # Structural layouts, nav sidebar, modals
├── style.css        # Premium dark glassmorphic styling, progress rings, animations
├── app.js           # Database state, SVG charting, Gemini API integration, local mockup databases
├── server.ps1       # Zero-dependency PowerShell static web server
├── calpal_preview.png # Generated app interface preview
└── README.md        # Documentation, workflows, and setup guide
```
