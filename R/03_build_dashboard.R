#!/usr/bin/env Rscript
# R/03_build_dashboard.R
# Injects outputs/model_results.json into dashboard/template.html to produce
# a 100% self-contained dashboard/index.html (works via file:// or HTTP).

script_arg <- grep("^--file=", commandArgs(trailingOnly = FALSE), value = TRUE)
repo_root <- if (length(script_arg) > 0L) {
  normalizePath(file.path(dirname(sub("^--file=", "", script_arg[1])), ".."),
                winslash = "/", mustWork = TRUE)
} else {
  normalizePath(getwd(), winslash = "/", mustWork = TRUE)
}

json_path <- file.path(repo_root, "outputs", "model_results.json")
tmpl_path <- file.path(repo_root, "dashboard", "template.html")
out_path  <- file.path(repo_root, "dashboard", "index.html")

stopifnot(file.exists(json_path), file.exists(tmpl_path))

json_text <- paste(readLines(json_path, warn = FALSE), collapse = "\n")
# Guard against </script> sequences inside JSON strings.
json_text <- gsub("</script>", "<\\/script>", json_text, fixed = TRUE)

tmpl_text <- paste(readLines(tmpl_path, warn = FALSE), collapse = "\n")
placeholder <- "__BBGM_MODEL_RESULTS_JSON__"
if (!grepl(placeholder, tmpl_text, fixed = TRUE)) {
  stop("Placeholder ", placeholder, " not found in ", tmpl_path)
}

html_out <- sub(placeholder, json_text, tmpl_text, fixed = TRUE)
writeLines(html_out, out_path, useBytes = TRUE)

cat(sprintf("[DASHBOARD] Built self-contained dashboard + half-page report: %s (%.1f KB)\n",
            out_path, file.info(out_path)$size / 1024))
