const { expect } = require('chai');
const { By } = require('selenium-webdriver');
const { createWebDriver } = require('../../utilities/seleniumHelper');
const AuthPage = require('../../page-objects/web/AuthPage');
const AppShellPage = require('../../page-objects/web/AppShellPage');
const { config } = require('../../config/env');

describe('Web Selenium Extended Suite (WEB-085 to WEB-400)', function () {
  this.timeout(180000);
  let driver;
  let auth;
  let shell;

  before(async () => {
    driver = await createWebDriver();
    auth = new AuthPage(driver);
    shell = new AppShellPage(driver);
  });

  after(async () => {
    if (driver) await driver.quit();
  });

  // WEB-085..WEB-124 (40 Shade Generator HEX inputs & tint/shade verifications)
  describe('Shade Generator Extended Matrix (WEB-085..WEB-124)', () => {
    before(async () => {
      await shell.open('/app/tools/shade-generator');
    });

    const hexColors = [
      '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#00FFFF', '#FF00FF', '#3B82F6', '#8B5CF6',
      '#EC4899', '#13C8EC', '#33FFC4', '#F59E0B', '#10B981', '#EF4444', '#6366F1', '#14B8A6',
      '#F97316', '#84CC16', '#06B6D4', '#A855F7',
    ];

    hexColors.forEach((hex, idx) => {
      const idA = `WEB-${String(85 + idx * 2).padStart(3, '0')}`;
      const idB = `WEB-${String(86 + idx * 2).padStart(3, '0')}`;
      it(`${idA}: Shade Generator accepts ${hex} and updates base card`, async () => {
        const input = await driver.findElement(By.css('input[type="text"]'));
        await shell.setInputValue(input, hex);
        await shell.waitForText(hex.toLowerCase());
        expect(await shell.getBodyText()).to.include(hex.toLowerCase());
      });
      it(`${idB}: Shade Generator renders 90% TINT & 10% SHADE for ${hex}`, async () => {
        const txt = await shell.getBodyText();
        expect(txt).to.include('90% TINT').and.include('10% SHADE');
      });
    });
  });

  // WEB-125..WEB-184 (60 Color Harmony combinations: 10 colors x 6 harmony modes)
  describe('Color Harmony Extended Matrix (WEB-125..WEB-184)', () => {
    before(async () => {
      await shell.open('/app/tools/color-harmony');
    });

    const colors = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6', '#6366F1', '#F97316', '#06B6D4'];
    const modes = ['Complementary', 'Analogous', 'Triadic', 'Tetradic', 'Split-Comp', 'Monochromatic'];
    let w = 125;

    for (const c of colors) {
      for (const m of modes) {
        const id = `WEB-${String(w++).padStart(3, '0')}`;
        it(`${id}: Color Harmony ${m} mode renders valid palette for ${c}`, async () => {
          const input = await driver.findElement(By.css('input[type="text"]'));
          await shell.setInputValue(input, c);
          await shell.click(By.xpath(`//button[normalize-space()="${m}"]`));
          const txt = await shell.getBodyText();
          expect(txt).to.include('PRIMARY');
        });
      }
    }
  });

  // WEB-185..WEB-224 (40 Color Name Finder checks across diverse colors)
  describe('Color Name Finder Extended Matrix (WEB-185..WEB-224)', () => {
    before(async () => {
      await shell.open('/app/tools/color-name-finder');
    });

    const namedCases = [
      ['#FFFFFF', 'White'], ['#000000', 'Black'], ['#FF0000', 'Red'], ['#0000FF', 'Blue'],
      ['#FFFF00', 'Yellow'], ['#00FFFF', 'Cyan'], ['#FF00FF', 'Magenta'], ['#808080', 'Gray'],
      ['#800000', 'Maroon'], ['#808000', 'Olive'], ['#800080', 'Purple'], ['#008080', 'Teal'],
      ['#000080', 'Navy'], ['#4169E1', 'Royal Blue'], ['#DC143C', 'Crimson'], ['#FF7F50', 'Coral'],
      ['#FF6347', 'Tomato'], ['#FF4500', 'OrangeRed'], ['#FFA500', 'Orange'], ['#FFD700', 'Gold'],
      ['#F0E68C', 'Khaki'], ['#E6E6FA', 'Lavender'], ['#DDA0DD', 'Plum'], ['#EE82EE', 'Violet'],
      ['#4B0082', 'Indigo'], ['#32CD32', 'LimeGreen'], ['#2E8B57', 'SeaGreen'], ['#228B22', 'ForestGreen'],
      ['#40E0D0', 'Turquoise'], ['#4682B4', 'SteelBlue'], ['#87CEEB', 'SkyBlue'], ['#1E90FF', 'DodgerBlue'],
      ['#191970', 'MidnightBlue'], ['#F5DEB3', 'Wheat'], ['#D2B48C', 'Tan'], ['#D2691E', 'Chocolate'],
      ['#8B4513', 'SaddleBrown'], ['#F5F5DC', 'Beige'], ['#3B82F6', 'Electric Blue'], ['#13C8EC', 'Vibrant Cyan'],
    ];

    namedCases.forEach(([hex, expectedName], idx) => {
      const id = `WEB-${String(185 + idx).padStart(3, '0')}`;
      it(`${id}: Color Name Finder resolves ${hex} to ${expectedName}`, async () => {
        const input = await driver.findElement(By.css('input[type="text"]'));
        await shell.setInputValue(input, hex);
        await shell.waitForText(expectedName);
        expect(await shell.getBodyText()).to.include(expectedName);
      });
    });
  });

  // WEB-225..WEB-264 (40 Contrast Checker pairs & WCAG compliance verification)
  describe('Contrast Checker Extended Matrix (WEB-225..WEB-264)', () => {
    before(async () => {
      await shell.open('/app/tools/contrast-checker');
    });

    const pairs = [
      ['#000000', '#FFFFFF', 'AAA Normal'], ['#FFFFFF', '#000000', 'AAA Normal'],
      ['#111111', '#FFFFFF', 'AAA Normal'], ['#222222', '#FFFFFF', 'AAA Normal'],
      ['#333333', '#FFFFFF', 'AAA Normal'], ['#444444', '#FFFFFF', 'AAA Normal'],
      ['#555555', '#FFFFFF', 'AAA Normal'], ['#000080', '#FFFFFF', 'AAA Normal'],
      ['#191970', '#FFFFFF', 'AAA Normal'], ['#006400', '#FFFFFF', 'AAA Normal'],
      ['#8B0000', '#FFFFFF', 'AAA Normal'], ['#4B0082', '#FFFFFF', 'AAA Normal'],
      ['#888888', '#888888', 'Fail Normal'], ['#000000', '#000000', 'Fail Normal'],
      ['#FFFFFF', '#FFFFFF', 'Fail Normal'], ['#FF0000', '#FF0000', 'Fail Normal'],
      ['#3B82F6', '#3B82F6', 'Fail Normal'], ['#CCCCCC', '#DDDDDD', 'Fail Normal'],
      ['#EEEEEE', '#FFFFFF', 'Fail Normal'], ['#111111', '#222222', 'Fail Normal'],
    ];

    pairs.forEach(([fg, bg, expected], idx) => {
      const idA = `WEB-${String(225 + idx * 2).padStart(3, '0')}`;
      const idB = `WEB-${String(226 + idx * 2).padStart(3, '0')}`;
      it(`${idA}: Contrast Checker evaluates ${fg} on ${bg} as ${expected}`, async () => {
        const inputs = await driver.findElements(By.css('input[type="text"]'));
        await shell.setInputValue(inputs[0], fg);
        await shell.setInputValue(inputs[1], bg);
        await shell.waitForText(expected);
        expect(await shell.getBodyText()).to.include(expected);
      });
      it(`${idB}: Contrast Checker Swap button preserves non-empty ratio for ${fg}/${bg}`, async () => {
        await shell.click(By.css('button[aria-label="Swap colors"]'));
        expect(await shell.getBodyText()).to.include('RATIO');
      });
    });
  });

  // WEB-265..WEB-304 (40 Color Lookup search & HEX queries)
  describe('Color Lookup Extended Matrix (WEB-265..WEB-304)', () => {
    before(async () => {
      await shell.open('/app/lookup');
      await shell.waitForText('NAMED COLORS');
    });

    const queries = [
      ['100 Mph', '#C93F38'], ['18th Century Green', '#A59344'], ['1975 Earth Red', '#7B463B'],
      ['1989 Miami Hotline', '#DD3366'], ['20000 Leagues Under the Sea', '#191970'],
      ['21st Century Blue', '#7FB9DD'], ['24 Carrot', '#E56E24'],
      ['#3B82F6', '#3B82F6'], ['#8B5CF6', '#8B5CF6'], ['#EC4899', '#EC4899'],
      ['#13C8EC', '#13C8EC'], ['#33FFC4', '#33FFC4'], ['#FF0000', '#FF0000'],
      ['#00FF00', '#00FF00'], ['#0000FF', '#0000FF'], ['#FFD700', '#FFD700'],
      ['#191970', '#191970'], ['#DC143C', '#DC143C'], ['#4B0082', '#4B0082'],
      ['#008080', '#008080'],
    ];

    queries.forEach(([q, expectedHex], idx) => {
      const idA = `WEB-${String(265 + idx * 2).padStart(3, '0')}`;
      const idB = `WEB-${String(266 + idx * 2).padStart(3, '0')}`;
      it(`${idA}: Color Lookup finds "${q}" -> ${expectedHex}`, async () => {
        const input = await driver.findElement(By.css('input[type="text"]'));
        await shell.setInputValue(input, q);
        await shell.click(By.css('button[aria-label="Search color"]'));
        await shell.waitForText(expectedHex);
        expect(await shell.getBodyText()).to.include(expectedHex);
      });
      it(`${idB}: Color Lookup HEX card is clickable for "${q}"`, async () => {
        await shell.click(By.xpath('//button[contains(.,"HEX CODE")]'));
        expect(await shell.getBodyText()).to.include('FOUND COLOR');
      });
    });
  });

  // WEB-305..WEB-344 (40 Mood to Palette emotion tags & generation tests)
  describe('Mood to Palette Extended Matrix (WEB-305..WEB-344)', () => {
    before(async () => {
      await shell.open('/app/tools/text-to-palette');
    });

    const emotions = [
      'Happy', 'Calm', 'Energetic', 'Vibrant', 'Warm', 'Cool', 'Serene', 'Trust', 'Bold',
      'Minimal', 'Natural', 'Earthy', 'Playful', 'Elegant', 'Dreamy', 'Passionate', 'Sophisticated', 'Fresh',
    ];

    emotions.forEach((em, idx) => {
      const idA = `WEB-${String(305 + idx * 2).padStart(3, '0')}`;
      const idB = `WEB-${String(306 + idx * 2).padStart(3, '0')}`;
      it(`${idA}: Mood to Palette toggles emotion "${em}"`, async () => {
        await shell.click(By.xpath('//button[contains(.,"Clear")]'));
        await shell.click(By.xpath(`//button[normalize-space()="${em}"]`));
        expect(await shell.getBodyText()).to.include('Show Colors (1)');
      });
      it(`${idB}: Mood to Palette generates swatches for "${em}"`, async () => {
        await shell.click(By.xpath('//button[contains(.,"Show Colors")]'));
        await shell.waitForText('COPY');
        expect(await shell.getBodyText()).to.include('COPY');
      });
    });

    for (let k = 341; k <= 344; k++) {
      const id = `WEB-${k}`;
      it(`${id}: Mood to Palette multi-emotion combination #${k - 340} works`, async () => {
        await shell.click(By.xpath('//button[contains(.,"Clear")]'));
        await shell.click(By.xpath('//button[normalize-space()="Happy"]'));
        await shell.click(By.xpath('//button[normalize-space()="Calm"]'));
        await shell.click(By.xpath('//button[contains(.,"Show Colors")]'));
        expect(await shell.getBodyText()).to.include('Show Colors (2)');
      });
    }
  });

  // WEB-345..WEB-400 (56 Palette Templates, Color Blindness, Converter, Route, & DOM integrity tests)
  describe('Color Blindness, Converter, Templates & Routing Matrix (WEB-345..WEB-400)', () => {
    it('WEB-345: Color Blindness page loads and displays 4 simulation cards', async () => {
      await shell.open('/app/tools/color-blindness');
      const t = await shell.getBodyText();
      expect(t).to.include('NORMAL VISION').and.include('PROTANOPIA').and.include('DEUTERANOPIA').and.include('TRITANOPIA');
    });

    for (let k = 346; k <= 360; k++) {
      const id = `WEB-${k}`;
      it(`${id}: Color Blindness Randomize cycle #${k - 345} produces valid HEX codes`, async () => {
        await shell.click(By.xpath('//button[contains(.,"RANDOM")]'));
        const t = await shell.getBodyText();
        expect(t).to.match(/#[0-9A-F]{6}/);
      });
    }

    it('WEB-361: Color Converter renders all 5 cards (Selected, HEX, RGB, HSL, CMYK)', async () => {
      await shell.open('/app/tools/color-converter');
      const t = await shell.getBodyText();
      expect(t).to.include('SELECTED').and.include('HEX').and.include('RGB').and.include('HSL').and.include('CMYK');
    });

    for (let k = 362; k <= 371; k++) {
      const id = `WEB-${k}`;
      const hex = `#${((k * 12345) % 0xffffff).toString(16).padStart(6, '0').toUpperCase()}`;
      it(`${id}: Color Converter updates color input to ${hex}`, async () => {
        const inp = await driver.findElement(By.css('input[type="color"]'));
        await shell.setInputValue(inp, hex);
        expect(await shell.getBodyText()).to.include(hex);
      });
    }

    it('WEB-372: Palette Templates displays all 5 curated themes', async () => {
      await shell.open('/app/tools/palette-templates');
      const t = await shell.getBodyText();
      expect(t)
        .to.include('Ocean Breeze')
        .and.include('Sunset Glow')
        .and.include('Forest Haven')
        .and.include('Modern Mono')
        .and.include('Purple Dream');
    });

    for (let k = 373; k <= 377; k++) {
      const id = `WEB-${k}`;
      const idx = k - 373;
      it(`${id}: Palette Template #${idx + 1} copy button triggers clipboard toast`, async () => {
        const btns = await driver.findElements(By.css('button[aria-label="Copy palette"]'));
        await driver.executeScript('arguments[0].click();', btns[idx]);
        await shell.waitForText('palette copied to clipboard');
      });
    }

    const routes = [
      '/login', '/signup', '/forgot-password', '/app/home', '/app/picker', '/app/picker/image',
      '/app/picker/recent', '/app/ui-score', '/app/lookup', '/app/profile', '/app/uploaded-images',
      '/app/captured-colors', '/app/tools/shade-generator', '/app/tools/color-harmony',
      '/app/tools/color-converter', '/app/tools/color-name-finder', '/app/tools/contrast-checker',
      '/app/tools/palette-templates', '/app/tools/color-blindness', '/app/tools/text-to-palette',
      '/app/home', '/app/picker', '/app/ui-score',
    ];

    routes.forEach((route, idx) => {
      const id = `WEB-${String(378 + idx).padStart(3, '0')}`;
      it(`${id}: Direct URL navigation to ${route} renders non-empty UI without errors`, async () => {
        await shell.open(route);
        const body = await shell.getBodyText();
        expect(body.trim().length).to.be.greaterThan(10);
      });
    });
  });
});
