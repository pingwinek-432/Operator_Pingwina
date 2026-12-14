# 🐧 Operator Pingwina

Operator Pingwina to osobiste centrum dowodzenia projektami — miejsce do tworzenia, rozwijania i organizowania pomysłów.

## Co działa w wersji 0.2?

- Neonowy, ciemny wygląd i polski interfejs.
- Pulpit z przykładowymi projektami.
- Dodawanie własnych projektów.
- Edytor trzech plików: `index.html`, `style.css` i `script.js`.
- Podgląd strony w osobnym, odizolowanym oknie.
- Ręczne uruchamianie i odświeżanie podglądu.
- Automatyczny zapis kodu i listy projektów w pamięci lokalnej przeglądarki.
- Przykładowy szablon strony włoskiej z sekcjami Attività i Contatto oraz odnośnikiem do https://boruja.org/.
- Włoski szablon zawiera mechanikę XP, sklepik z rybami, bonus ×2 na godzinę, karmienie pingwinka na 3 godziny i nagrody za zadania.

## Asystent

Nie tworzymy osobnego Pingwin AI. Asystentem ma być ChatGPT — można korzystać z pomocy w rozmowie. Bezpośrednie połączenie z poziomu aplikacji jest osobnym, przyszłym etapem i nie jest jeszcze aktywne.

## Uruchomienie

Otwórz `index.html` w przeglądarce albo opublikuj repozytorium przez GitHub Pages.

## Pliki

- `index.html` — struktura aplikacji.
- `style.css` — wygląd pulpitu i edytora.
- `script.js` — projekty, edytor, zapis i podgląd.

## Ważne ograniczenia obecnej wersji

- Kod i projekty zapisują się w pamięci lokalnej tej przeglądarki, a nie na GitHubie.
- Edytor nie ma jeszcze importu ani eksportu plików.
- Aplikacja nie ma dostępu do plików komputera.
- Podgląd uruchamia kod w odizolowanym iframe; to nie jest jeszcze pełne środowisko programistyczne.
- Szablon włoski jest przykładem startowym. Nie importuje automatycznie kodu z wcześniejszej strony.

## Plan rozwoju

1. Menedżer plików oraz import i eksport projektów.
2. Otwieranie i zapisywanie projektów w GitHub.
3. Dalsza rozbudowa edytora i podglądu.
4. Bezpieczne połączenie Operatora z ChatGPT.
