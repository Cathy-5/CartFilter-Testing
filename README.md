# CartFilter

**Understand grocery spending. Plan before shopping. Stay within budget.**

CartFilter is a responsive grocery budgeting application built with React. It
converts receipt images into editable spending records, groups
purchases by category, and connects those insights with a weekly budget,
shopping-day goal, and reusable shopping list.

## Features

- **Receipt analysis** with local OCR for Swedish and English receipts
- **Manual review** for correcting item names, quantities, prices, totals, and
  categories before saving
- **Spending insights** with category percentages, recent receipts, and the
  largest spending category
- **Weekly budgeting** with spent, remaining, and progress status
- **Shopping-day planning** based on unique supermarket days each week
- **Shopping lists** with receipt suggestions and estimated-price comparison
- **Category learning** that remembers each user's corrections
- **Duplicate protection** to prevent the same receipt from being saved twice
- **Multiple currencies** with SEK, EUR, and USD display
- **Responsive design** for phones, tablets, and laptops
- **Local-first storage** using the browser's localStorage; no account or cloud upload is required

## Preview

<table>
<tr>
<td align="center" width="50%">
<strong>1. Home Dashboard</strong><br><br>
<img src="./docs/cartfilter-home-dashboard.png" alt="CartFilter home dashboard" width="420">
</td>
<td align="center" width="50%">
<strong>2. Receipt Insights</strong><br><br>
<img src="./docs/cartfilter-receipt-insights.png" alt="Receipt spending analysis and category chart" width="420">
</td>
</tr>
<tr>
<td align="center" width="50%">
<strong>3. Weekly Budget</strong><br><br>
<img src="./docs/cartfilter-weekly-budget.png" alt="Weekly grocery budget and spending progress" width="420">
</td>
<td align="center" width="50%">
<strong>4. Shopping List</strong><br><br>
<img src="./docs/cartfilter-shopping-list.png" alt="Shopping list with estimated prices" width="420">
</td>
</tr>
</table>

## How It Works

1. Upload a receipt file or take a photo.
2. Review the detected store, date, items, categories, and total.
3. Correct uncertain information and save the receipt.
4. Use the results to monitor spending, plan shopping days, and prepare a list.

If a receipt cannot be read reliably, the user can enter or correct its items
manually instead of abandoning the process.

## Supported Receipt Files

- JPG and JPEG
- PNG
- WebP
- BMP
- GIF
- AVIF
- HEIC and HEIF
- PDF

PDF processing is limited to the first five pages. Source files must be smaller
than 10 MB. Receipt files are processed locally and are not uploaded or saved
as original images.

## Tech Stack

- React 19
- Create React App
- JavaScript
- CSS
- Tesseract.js
- PDF.js
- heic2any
- Recharts
- Lucide React
- React Testing Library

## Getting Started

### Requirements

- Node.js 18 or newer
- npm
- A modern browser with JavaScript enabled

### Installation

```bash
git clone https://github.com/Cathy-5/CartFilter.git
cd CartFilter
npm install
```

No Firebase project or environment variables are required. Data is stored only
in the current browser. Clearing browser storage removes the local data, and
the data is not available automatically on another device.

### Development

```bash
npm start
```

Visit `http://localhost:3000`.

## Testing

```bash
npm test
```

The test suite covers receipt parsing, discounts, deposits, manual corrections,
duplicate protection, shopping days, weekly budget status, shopping lists, and
supported receipt file paths.

## Production Build

```bash
npm run build
```

The optimized application is generated in the `build` directory.

## Project Structure

```text
src
  CartFilter.jsx      Main application behavior and interface
  index.css           Responsive styles and design system
  App.test.js         Application and receipt-parser tests
  assets              Logo and visual assets

public                Browser icons and application metadata
```

## Privacy

Receipt OCR, PDF rendering, and HEIC conversion run in the browser. CartFilter
does not use Google Document AI or a paid generative AI service for receipt
reading.

After review, the application stores parsed receipt data, OCR text, preferences,
and learned corrections in the current browser's localStorage. The original
receipt image is not stored or uploaded.

## Current Limitations

- Receipt recognition is not guaranteed and depends on image quality and
  receipt structure.
- Automatic OCR currently supports Swedish and English.
- Unfamiliar stores and non-grocery receipts may require manual review.
- Currency normalization uses configured application rates, not live exchange
  rates.
- PDF analysis processes a maximum of five pages.

CartFilter is an MVP under active development. Automatic results should always
be reviewed before saving.
