import React, { useMemo, useState } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { useAppStore } from "../viewmodels/AppProvider";
import {
  calculateCosts,
  decimal,
  duration,
  money,
} from "../models/calculations";
import { photoSource } from "../services/photos";
import { BrandHeader, Button, Content, Icon, Screen } from "./components/ui";
import { colors, fonts, styles as s } from "./theme";

export default function ProductsScreen() {
  const { data } = useAppStore();
  const [query, setQuery] = useState("");
  const products = useMemo(
    () =>
      data!.products.filter((p) =>
        p.title
          .toLocaleLowerCase("pt-BR")
          .includes(query.toLocaleLowerCase("pt-BR").trim()),
      ),
    [data, query],
  );
  return (
    <Screen>
      <Content>
        <BrandHeader
          action="Novo produto"
          onAction={() => router.push("/produto")}
        />
        <View style={{ gap: 5 }}>
          <Text style={s.title}>Produtos</Text>
          <Text style={s.subtitle}>Custos e lucros por peça.</Text>
        </View>
        <View style={[s.card, s.row, { paddingHorizontal: 14, height: 50 }]}>
          <Icon name="search" color={colors.muted} size={17} />
          <TextInput
            accessibilityLabel="Buscar produto"
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar produto"
            placeholderTextColor={colors.muted}
            style={{
              flex: 1,
              fontFamily: fonts.regular,
              color: colors.ink,
              fontSize: 14,
              height: "100%",
            }}
          />
          {query !== "" && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Limpar busca"
              onPress={() => setQuery("")}
              style={{ padding: 8 }}
            >
              <Icon name="x" size={16} />
            </Pressable>
          )}
        </View>
        <View style={{ gap: 14, marginTop: 8 }}>
          <View style={s.between}>
            <Text style={s.section}>Meus produtos</Text>
            <Text style={s.small}>
              {products.length}{" "}
              {products.length === 1 ? "cadastrado" : "cadastrados"}
            </Text>
          </View>
          {products.map((product) => {
            const costs = calculateCosts(
              product,
              product.snapshot,
              product.salePrice,
            );
            const loss = costs.profit !== undefined && costs.profit < 0;
            return (
              <Pressable
                key={product.id}
                accessibilityRole="button"
                accessibilityLabel={`Editar ${product.title}`}
                onPress={() =>
                  router.push({
                    pathname: "/produto",
                    params: { id: product.id },
                  })
                }
                style={({ pressed }) => [
                  s.card,
                  local.product,
                  pressed && { opacity: 0.7 },
                ]}
              >
                {product.photo ? (
                  <View style={local.image}>
                    <Image
                      source={photoSource(product.photo)}
                      accessibilityLabel={`Foto de ${product.title}`}
                      style={[
                        StyleSheet.absoluteFill,
                        { width: "100%", height: "100%" },
                      ]}
                      resizeMode="cover"
                    />
                  </View>
                ) : (
                  <View
                    style={[
                      local.image,
                      {
                        backgroundColor: colors.pale,
                        justifyContent: "center",
                        alignItems: "center",
                      },
                    ]}
                  >
                    <Icon name="box" size={32} />
                  </View>
                )}
                <View style={local.details}>
                  <View style={s.between}>
                    <Text style={[s.section, { flex: 1 }]}>
                      {product.title}
                    </Text>
                    <Icon name="chevron-right" size={16} />
                  </View>
                  <Text style={s.small}>
                    {duration(product.printMinutes)} ·{" "}
                    {decimal(product.grams, product.grams % 1 ? 1 : 0)} g
                  </Text>
                  <View style={[s.divider, { marginVertical: 9 }]} />
                  <View style={{ flexDirection: "row", gap: 14 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.small}>Custo</Text>
                      <Text style={local.amount}>{money(costs.total)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.small}>Venda</Text>
                      <Text style={local.amount}>
                        {product.salePrice === undefined
                          ? "—"
                          : money(product.salePrice)}
                      </Text>
                    </View>
                  </View>
                  <View
                    style={[
                      local.profit,
                      loss && { backgroundColor: colors.dangerPale },
                    ]}
                  >
                    <Icon
                      name={loss ? "trending-down" : "trending-up"}
                      size={12}
                      color={loss ? colors.danger : colors.primary}
                    />
                    <Text
                      style={[
                        local.profitText,
                        loss && { color: colors.danger },
                      ]}
                    >
                      {costs.profit === undefined
                        ? "Sem preço de venda"
                        : `${money(Math.abs(costs.profit))} de ${loss ? "prejuízo" : "lucro"}`}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
          {!products.length && (
            <View
              style={[s.card, { padding: 25, alignItems: "center", gap: 14 }]}
            >
              <Icon name="box" size={32} />
              <Text style={s.section}>
                {query
                  ? "Nenhum produto encontrado"
                  : "Sua próxima ideia começa aqui"}
              </Text>
              <Text style={[s.subtitle, { textAlign: "center" }]}>
                {query
                  ? "Tente buscar por outro título."
                  : "Cadastre uma peça para descobrir o custo e escolher seu preço."}
              </Text>
              {!query && (
                <Button
                  title="Novo produto"
                  onPress={() => router.push("/produto")}
                  icon="plus"
                />
              )}
            </View>
          )}
        </View>
      </Content>
    </Screen>
  );
}
const local = StyleSheet.create({
  product: { flexDirection: "row", minHeight: 174 },
  image: {
    overflow: "hidden",
    width: "32%",
    alignSelf: "stretch",
    minHeight: 174,
  },
  details: { flex: 1, padding: 13 },
  amount: { fontFamily: fonts.heavy, fontSize: 15, color: colors.ink },
  profit: {
    backgroundColor: colors.pale,
    borderRadius: 9,
    paddingHorizontal: 8,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    marginTop: 12,
  },
  profitText: { fontFamily: fonts.bold, color: colors.primary, fontSize: 11 },
});
