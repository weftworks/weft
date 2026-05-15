package au.beckam.weft.dev.snapshot.model;

import java.util.ArrayList;
import java.util.List;

public final class SnapshotRecipe {
    public String id;
    public String type;
    public SnapshotItemStack result;
    public List<SnapshotIngredient> ingredients = new ArrayList<>();
}