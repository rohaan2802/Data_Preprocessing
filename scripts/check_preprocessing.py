"""Recompute dataset checks and compare customer regressions on one held-out split."""

import argparse
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

ROOT = Path(__file__).resolve().parents[1]
DIABETES_FEATURES = ["Urea", "Cr", "HbA1c", "Chol", "TG", "HDL", "LDL", "VLDL", "BMI"]


def diabetes_audit():
    raw = pd.read_csv(ROOT / "data" / "diabetes_unclean.csv")
    numeric = raw.select_dtypes(include="number")
    missing = numeric.isna().sum().loc[lambda counts: counts.gt(0)]
    observed = numeric[missing.index]
    means, medians = observed.mean(), observed.median()
    mean_filled = numeric.fillna(numeric.mean())
    median_filled = numeric.fillna(numeric.median())
    scaled = StandardScaler().fit_transform(mean_filled[DIABETES_FEATURES])
    labels = raw["CLASS"].str.strip().value_counts().sort_index()
    return raw, missing, means, medians, mean_filled, median_filled, scaled, labels


def customer_comparison():
    """Repeat the notebook's synthetic setup using observed target values only."""
    rng = np.random.RandomState(42)
    customer = pd.DataFrame({
        "Age": rng.randint(18, 70, 50),
        "Income": rng.randint(20000, 100000, 50),
        "SpendingScore": rng.randint(1, 100, 50),
    })
    customer.loc[5, "Income"] = np.nan
    customer.loc[10, "SpendingScore"] = np.nan
    labeled = customer.dropna(subset=["SpendingScore"])
    X_train, X_test, y_train, y_test = train_test_split(
        labeled[["Age", "Income"]], labeled["SpendingScore"],
        test_size=0.2, random_state=42,
    )
    configurations = {
        "Zero fill": [SimpleImputer(strategy="constant", fill_value=0)],
        "Train mean": [SimpleImputer(strategy="mean")],
        "Train mean + scaling": [SimpleImputer(strategy="mean"), StandardScaler()],
    }
    metrics = []
    for label, preprocessors in configurations.items():
        model = make_pipeline(*preprocessors, LinearRegression())
        model.fit(X_train, y_train)
        predicted = model.predict(X_test)
        metrics.append((label, mean_absolute_error(y_test, predicted), r2_score(y_test, predicted)))
    return pd.DataFrame(metrics, columns=["Preprocessing", "MAE", "R²"]), len(y_train), len(y_test)


def render_gallery(panels):
    """Save the six audit panels and optimized gallery thumbnails."""
    import matplotlib
    matplotlib.use("Agg")
    from matplotlib import pyplot as plt
    from PIL import Image

    for name, title, subtitle, headers, rows in panels:
        fig, ax = plt.subplots(figsize=(14, 9), dpi=100, facecolor="#f8f9fd")
        fig.text(.08, .895, title, fontsize=29, weight="bold", color="#222143")
        fig.text(.08, .833, subtitle, fontsize=13, color="#4e4d65")
        ax.set_axis_off()
        ax.set_position([.08, .15, .84, .60])
        table = ax.table(cellText=rows, colLabels=headers, cellLoc="left", colLoc="left", loc="upper center")
        table.auto_set_font_size(False)
        table.set_fontsize(15)
        table.scale(1, 2.5)
        for (row, _column), cell in table.get_celld().items():
            cell.set_edgecolor("#d9dae8")
            cell.set_facecolor("#3b348c" if row == 0 else ("#ffffff" if row % 2 else "#eef0fa"))
            cell.get_text().set_color("white" if row == 0 else "#222143")
        fig.text(.08, .075, "Data Preprocessing  •  ML for Robotics", fontsize=12, color="#4e4d65")
        full = ROOT / "assets" / "screenshots" / f"{name}.png"
        fig.savefig(full, facecolor=fig.get_facecolor())
        plt.close(fig)
        with Image.open(full) as source:
            source.thumbnail((1280, 900), Image.Resampling.LANCZOS)
            source.save(ROOT / "assets" / "thumbs" / f"{name}.webp", quality=86)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--render-gallery", action="store_true", help="Regenerate panels 19–24.")
    args = parser.parse_args()
    raw, missing, means, medians, mean_filled, median_filled, scaled, labels = diabetes_audit()
    metrics, train, test = customer_comparison()
    print(f"Diabetes table: {len(raw)} rows, {raw.shape[1]} columns, {int(raw.isna().sum().sum())} missing cells.")
    print(missing.to_string())
    print(f"Numeric missing cells after mean / median: {mean_filled.isna().sum().sum()} / {median_filled.isna().sum().sum()}")
    print(f"Customer split: {train} training / {test} held out, one unobserved target excluded")
    print(metrics.to_string(index=False, float_format=lambda value: f"{value:.6f}"))
    if not args.render_gallery:
        return
    gender = raw["Gender"].value_counts().sort_index()
    panels = [
        ("19_missing_cells_by_feature", "Missing numeric cells by column", "Dataset audit  •  Counts from diabetes_unclean.csv", ["Column", "Missing cells"], list(missing.items())),
        ("20_imputation_statistics", "Mean and median fill values", "Calculated on the observed values before any fill", ["Column", "Observed mean", "Observed median"], [(col, f"{means[col]:.4f}", f"{medians[col]:.4f}") for col in missing.index]),
        ("21_scaling_checks", "StandardScaler output checks", "Checks across the whole exploratory diabetes table (population standard deviation)", ["Feature", "Mean", "Std (ddof=0)"], [(col, f"{abs(scaled[:, i].mean()):.4f}", f"{scaled[:, i].std():.4f}") for i, col in enumerate(DIABETES_FEATURES)]),
        ("22_categorical_audit", "Categorical and identifier audit", "Class counts use stripped labels for this audit. The input CSV stays unchanged.", ["Check", "Value"], [*( (f"Trimmed CLASS {key}", val) for key, val in labels.items()), ("Lowercase Gender f", gender.get("f", 0)), ("CLASS values with whitespace", (raw["CLASS"] != raw["CLASS"].str.strip()).sum()), ("Distinct IDs", raw["ID"].nunique())]),
        ("23_customer_split", "Customer evaluation split", "Same seeded synthetic records as the archived customer example", ["Row group", "Count"], [("Synthetic rows", 50), ("Rows with missing target excluded", 50-train-test), ("Training rows", train), ("Held-out rows", test)]),
        ("24_heldout_regression_metrics", "Held-out customer regression", "Preprocessors are fitted on training inputs only. Every row uses the same split.", ["Preprocessing", "MAE", "R²"], [(label, f"{mae:.4f}", f"{r2:.4f}") for label, mae, r2 in metrics.itertuples(index=False, name=None)]),
    ]
    render_gallery(panels)


if __name__ == "__main__":
    main()
