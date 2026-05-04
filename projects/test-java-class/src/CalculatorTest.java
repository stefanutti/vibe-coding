public class CalculatorTest {

    private static int passed = 0;
    private static int failed = 0;

    public static void main(String[] args) {
        System.out.println("=== CalculatorTest ===");
        System.out.println();

        testAddizione();
        testSottrazione();
        testMoltiplicazione();
        testDivisione();
        testDivisionePerZero();
        testOperatoreInvalido();

        System.out.println();
        System.out.printf("Risultato: %d PASS, %d FAIL%n", passed, failed);

        if (failed > 0) System.exit(1);
    }

    private static void testAddizione() {
        double result = Calculator.calculate(3, "+", 4);
        assertEquals("Addizione: 3 + 4 = 7", 7.0, result);
    }

    private static void testSottrazione() {
        double result = Calculator.calculate(10, "-", 3);
        assertEquals("Sottrazione: 10 - 3 = 7", 7.0, result);
    }

    private static void testMoltiplicazione() {
        double result = Calculator.calculate(3, "*", 4);
        assertEquals("Moltiplicazione: 3 * 4 = 12", 12.0, result);
    }

    private static void testDivisione() {
        double result = Calculator.calculate(10, "/", 2);
        assertEquals("Divisione: 10 / 2 = 5", 5.0, result);
    }

    private static void testDivisionePerZero() {
        try {
            Calculator.calculate(5, "/", 0);
            fail("Divisione per zero: attesa IllegalArgumentException");
        } catch (IllegalArgumentException e) {
            pass("Divisione per zero: IllegalArgumentException lanciata correttamente");
        }
    }

    private static void testOperatoreInvalido() {
        try {
            Calculator.calculate(5, "?", 3);
            fail("Operatore invalido: attesa IllegalArgumentException");
        } catch (IllegalArgumentException e) {
            pass("Operatore invalido: IllegalArgumentException lanciata correttamente");
        }
    }

    private static void assertEquals(String label, double expected, double actual) {
        if (Double.compare(expected, actual) == 0) {
            pass(label);
        } else {
            fail(label + " [atteso=" + expected + ", ottenuto=" + actual + "]");
        }
    }

    private static void pass(String label) {
        System.out.println("[PASS] " + label);
        passed++;
    }

    private static void fail(String label) {
        System.out.println("[FAIL] " + label);
        failed++;
    }
}
