"""Find saved retrospective editions and query their exported tables locally."""
import argparse
import csv
import gzip
import json
from pathlib import Path
import sys


TABLES = {
    "activity": "activity.csv",
    "daily": "daily-activity.csv",
    "project": "project.csv",
    "provider": "provider.csv",
    "profile": "profile.csv",
    "model": "model.csv",
    "role": "role.csv",
    "episodes": "episodes.csv",
    "friction": "friction.csv",
    "proposals": "proposals.csv",
    "batches": "review-batches.csv",
    "messages": "message-review.csv.gz",
    "responses": "responses.csv.gz",
    "intervals": "intervals.csv.gz",
}


def read_json(path):
    with path.open(encoding="utf-8") as stream:
        return json.load(stream)


def edition_metadata(edition):
    timings = edition / "stage-timings.json"
    if timings.is_file() and read_json(timings).get("status") != "complete":
        raise ValueError("collection is incomplete")
    manifest = read_json(edition / "coverage-manifest.json")
    checks = read_json(edition / "checks.json")
    groups = [checks.get(period, {}) for period in ("current", "comparison")]
    if not all(groups) or any(value is not True for group in groups for value in group.values()):
        raise ValueError("missing or failing reconciliation checks")
    if checks != manifest["checks"] or not (edition / "report.md").is_file():
        raise ValueError("incomplete edition or inconsistent checks")
    return manifest["window"]


def list_editions(archive):
    writer = csv.writer(sys.stdout)
    writer.writerow(["edition", "current_start", "exclusive_end", "comparison_start",
                     "timezone", "frozen_at", "scope", "status"])
    for edition in sorted(archive.expanduser().glob("*/edition-*")):
        try:
            w = edition_metadata(edition)
            scope = "all projects" if w.get("all_projects") is True else "see manifest"
            writer.writerow([edition, w["start"], w["exclusive_end"], w["comparison_start"],
                             w["timezone"], w["frozen_at"], scope, "checked"])
        except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
            writer.writerow([edition, "", "", "", "", "", "", f"unavailable ({error})"])


def show_table(args):
    edition = args.edition.expanduser()
    window = edition_metadata(edition)
    name = TABLES[args.table]
    path = edition / args.period / name
    start, end = window["start"], window["exclusive_end"]
    if args.period == "comparison":
        start, end = window["comparison_start"], start
    print(f"{args.period} [{start}, {end}) · {window['timezone']} · {path}", file=sys.stderr)
    opener = gzip.open if name.endswith(".gz") else open
    with opener(path, "rt", encoding="utf-8", newline="") as stream:
        rows = csv.DictReader(stream)
        if not rows.fieldnames:
            raise ValueError("missing CSV header")
        filters = []
        for expression in args.where:
            column, equals, value = expression.partition("=")
            if not equals or column not in rows.fieldnames:
                raise ValueError(f"invalid filter {expression!r}. Available columns: {', '.join(rows.fieldnames)}")
            filters.append((column, value))
        writer = csv.DictWriter(sys.stdout, rows.fieldnames)
        writer.writeheader()
        for row in rows:
            if all(row[column] == value for column, value in filters):
                writer.writerow(row)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    inventory = commands.add_parser("list", help="list canonical editions and their frozen boundaries")
    inventory.add_argument("--archive", type=Path, default=Path.home() / "agent-retrospectives" / "runs")
    table = commands.add_parser("table", help="stream one saved table as CSV")
    table.add_argument("edition", type=Path, help="canonical edition or exported report directory")
    table.add_argument("table", choices=TABLES)
    table.add_argument("--period", choices=("current", "comparison"), default="current")
    table.add_argument("--where", action="append", default=[], metavar="COLUMN=VALUE",
                       help="exact, case-sensitive filter, repeatable")
    args = parser.parse_args()
    try:
        if args.command == "list":
            list_editions(args.archive)
        else:
            show_table(args)
    except BrokenPipeError:
        return
    except (OSError, ValueError, KeyError, TypeError, AttributeError, csv.Error) as error:
        parser.exit(1, f"{parser.prog}: {error}\n")


if __name__ == "__main__":
    main()
