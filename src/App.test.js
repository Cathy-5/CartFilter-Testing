import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import CartFilter, {
  getCategoryRankColor,
  getReceiptLineItems,
  getReceiptProductPrice,
  getReceiptFileKind,
  getShoppingDaysStatus,
  getWeeklyBudgetStatus,
  isLikelyBlurryReceiptImageData,
  isLowResolutionReceiptImage,
  parseReceiptText
} from './CartFilter';

beforeEach(() => {
  window.localStorage.clear();
});

test('keeps category colors distinct and ranked', () => {
  const colors = Array.from({ length: 10 }, (_, index) => getCategoryRankColor(index));

  expect(new Set(colors).size).toBe(colors.length);
  expect(colors[0]).not.toBe(colors[1]);
});

test.each([
  [1, 3, 'on-track'],
  [2, 3, 'getting-close'],
  [3, 3, 'reached'],
  [4, 3, 'over'],
  [5, 3, 'significantly-over'],
  [0, 0, 'not-set']
])('classifies %s of %s shopping days as %s', (used, limit, expected) => {
  expect(getShoppingDaysStatus(used, limit).key).toBe(expected);
});

test.each([
  [0, 0, 'not-set'],
  [639, 800, 'on-track'],
  [640, 800, 'getting-close'],
  [800, 800, 'reached'],
  [801, 800, 'over'],
  [960, 800, 'significantly-over']
])('classifies SEK %s from SEK %s as %s', (spent, budget, expected) => {
  expect(getWeeklyBudgetStatus(spent, budget).key).toBe(expected);
});

test('parses a Swedish receipt total and excludes discount and deposit lines from products', () => {
  const receipt = parseReceiptText(`
    Willys Växjö Teleborg
    COLA SOCKERFRI 2L 13,15
    +PANT ENG PET >1L 2,00
    Rabatt: CHOKLAD -9,00
    SPENAT 23,90
    Totalt 2 varor
    Totalt 29,05 SEK
  `);

  expect(receipt.total).toBe(29.05);
  expect(receipt.items.some((item) => /total|tax|payment/i.test(item.key))).toBe(false);
});

test('removes a leading amount from a known supermarket name', () => {
  const receipt = parseReceiptText(`
    168,06 kr ICA Kvantum Teleborg
    Burgenerfels 27,70
    Total 27,70 SEK
  `);

  expect(receipt.merchant).toBe('ICA Kvantum Teleborg');
});

test('parses French total labels without treating the total as a product', () => {
  const receipt = parseReceiptText(`
    Le Bistrot des Arts
    Pain 2,00
    Jus de fruit 5,00
    NET TTC EUR 7,00
    Total TTC 7,00
  `);

  expect(receipt.total).toBe(7);
  expect(receipt.items.some((item) => /NET TTC|Total TTC/i.test(item.name))).toBe(false);
});

test('recognizes supported local file preparation types', () => {
  expect(getReceiptFileKind({ name: 'receipt.pdf', type: 'application/pdf' })).toBe('pdf');
  expect(getReceiptFileKind({ name: 'receipt.jpg', type: 'image/jpeg' })).toBe('image');
  expect(getReceiptFileKind({ name: 'receipt.heic', type: 'image/heic' })).toBe('heic');
});

test('flags small or visibly blurry receipt images', () => {
  expect(isLowResolutionReceiptImage(500, 700)).toBe(true);
  expect(isLowResolutionReceiptImage(1600, 2400)).toBe(false);
  expect(isLikelyBlurryReceiptImageData([], 0, 0)).toBe(false);
});

test('starts in local mode without a Google sign-in prompt', async () => {
  render(<CartFilter />);

  expect(await screen.findByRole('heading', { name: /welcome to cartfilter/i })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /sign in with google/i })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: /account: local/i })).toBeInTheDocument();
});

test('persists a manually added shopping item locally', async () => {
  render(<CartFilter />);
  fireEvent.click(screen.getByRole('button', { name: /^shopping list$/i }));

  const input = screen.getByPlaceholderText(/milk, tomatoes, rice/i);
  fireEvent.change(input, { target: { value: 'Oats' } });
  fireEvent.click(screen.getByRole('button', { name: /^add$/i }));

  expect(await screen.findByText('Oats')).toBeInTheDocument();
  const saved = JSON.parse(window.localStorage.getItem('cartfilter-local-data-v1'));
  expect(saved.shoppingList.some((item) => item.name === 'Oats')).toBe(true);
});

test('saves the current shopping list as a reusable local template', async () => {
  render(<CartFilter />);
  fireEvent.click(screen.getByRole('button', { name: /^shopping list$/i }));
  fireEvent.change(screen.getByPlaceholderText(/milk, tomatoes, rice/i), { target: { value: 'Oats' } });
  fireEvent.click(screen.getByRole('button', { name: /^add$/i }));
  fireEvent.click(screen.getByText('My templates'));
  fireEvent.change(screen.getByPlaceholderText('Template name'), { target: { value: 'Breakfast' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save current list' }));

  expect(await screen.findByText(/Breakfast · 1/)).toBeInTheDocument();
  const saved = JSON.parse(window.localStorage.getItem('cartfilter-local-data-v1'));
  expect(saved.shoppingTemplates[0].name).toBe('Breakfast');
  expect(saved.shoppingTemplates[0].items[0].name).toBe('Oats');
});

test('rejects whitespace-only shopping items', () => {
  render(<CartFilter />);
  fireEvent.click(screen.getByRole('button', { name: /^shopping list$/i }));
  fireEvent.change(screen.getByPlaceholderText(/milk, tomatoes, rice/i), { target: { value: '   ' } });
  fireEvent.click(screen.getByRole('button', { name: /^add$/i }));

  expect(screen.queryByText(/^\s+$/)).not.toBeInTheDocument();
});

test('does not create an invalid total from unrelated receipt text', () => {
  expect(parseReceiptText('hello this is not a grocery receipt')).toBeNull();
});

test('retrieves prices from legacy receipt items and falls back from zero unit prices', () => {
  const receipt = {
    currency: 'SEK',
    items: [{ name: 'Milk', key: 'dairy', amount: '24,90' }]
  };
  const lines = getReceiptLineItems(receipt);

  expect(lines).toHaveLength(1);
  expect(lines[0].type).toBe('product');
  expect(getReceiptProductPrice({ unitPrice: '0', amount: '24,90' }, 'SEK')).toBe(24.9);
});
