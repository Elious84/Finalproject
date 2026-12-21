#!/bin/sh
set -eu
# Measure all PHPUnit cases. Playwright runs in another PHP process.
vendor/bin/phpunit --testdox --colors=never --coverage-clover /tmp/jeb-clover.xml
php -r '
$project = simplexml_load_file("/tmp/jeb-clover.xml")->project;
$ok = true;
foreach (["/Http/Controllers/", "/Services/", "/app/"] as $path) {
    $total = $covered = 0;
    foreach ($project->xpath(".//file") as $file) {
        if (str_contains((string) $file["name"], $path)) {
            $total += (int) $file->metrics["statements"];
            $covered += (int) $file->metrics["coveredstatements"];
        }
    }
    if (!$total) {
        throw new RuntimeException("No executable lines found for ".$path);
    }
    $label = $path === "/app/" ? "Controllers + Services" : $path;
    printf("%s: %d/%d (%.2f%%)\n", $label, $covered, $total, 100 * $covered / $total);
    $ok = $ok && 100 * $covered >= 60 * $total;
}
exit($ok ? 0 : 1);
'
