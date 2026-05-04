import java.util.Scanner;

public class Calculator {

    public static double calculate(double a, String op, double b) {
        switch (op) {
            case "+": return a + b;
            case "-": return a - b;
            case "*": return a * b;
            case "/":
                if (b == 0) throw new IllegalArgumentException("Errore: divisione per zero.");
                return a / b;
            default:
                throw new IllegalArgumentException("Errore: operatore non valido '" + op + "'.");
        }
    }

    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        System.out.println("=== Calcolatrice ===");
        System.out.println("Operatori supportati: + - * /");
        System.out.println("Digita 'exit' al primo numero per uscire.");
        System.out.println();

        while (true) {
            System.out.print("Primo numero (o 'exit'): ");
            String input = scanner.nextLine().trim();
            if (input.equalsIgnoreCase("exit")) {
                System.out.println("Arrivederci!");
                break;
            }

            double a;
            try {
                a = Double.parseDouble(input);
            } catch (NumberFormatException e) {
                System.out.println("Errore: inserisci un numero valido.");
                continue;
            }

            System.out.print("Operatore (+, -, *, /): ");
            String op = scanner.nextLine().trim();

            System.out.print("Secondo numero: ");
            double b;
            try {
                b = Double.parseDouble(scanner.nextLine().trim());
            } catch (NumberFormatException e) {
                System.out.println("Errore: inserisci un numero valido.");
                continue;
            }

            try {
                double result = calculate(a, op, b);
                System.out.printf("Risultato: %s %s %s = %s%n",
                        format(a), op, format(b), format(result));
            } catch (IllegalArgumentException e) {
                System.out.println(e.getMessage());
            }

            System.out.println();
        }

        scanner.close();
    }

    private static String format(double v) {
        return v == (long) v ? String.valueOf((long) v) : String.valueOf(v);
    }
}
