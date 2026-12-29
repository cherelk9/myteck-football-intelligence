"""Command-line entry point for the isolated football model research pipeline."""

import runpy


if __name__ == "__main__":
    runpy.run_module("myteck_football.training", run_name="__main__")
