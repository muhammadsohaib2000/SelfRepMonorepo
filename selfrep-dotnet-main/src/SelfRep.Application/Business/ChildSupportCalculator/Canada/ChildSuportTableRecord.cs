using FileHelpers;

namespace SelfRep.Business.ChildSupportCalculator.Canada;

[DelimitedRecord(",")]
[IgnoreEmptyLines]
public class ChildSupportTableRecord
{
    [FieldConverter(ConverterKind.Int32)]
    [FieldOrder(1)]
    public int MinAmount;

    [FieldConverter(ConverterKind.Int32)]
    [FieldOrder(2)]
    public int MaxAmount;

    [FieldConverter(ConverterKind.Int32)]
    [FieldOrder(3)]
    public int Basic;

    [FieldConverter(ConverterKind.Decimal)]
    [FieldOrder(4)]
    public decimal Percentage { get; set; }


    [FieldConverter(ConverterKind.Int32)]
    [FieldOrder(5)]
    public int OfIncomeOver;

}
