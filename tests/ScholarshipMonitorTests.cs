using JanSaathi;
using Xunit;

public class ScholarshipMonitorTests {
    [Fact]
    public void ReopeningAppliesOnlyToThePublishedClassCategoryAndApplicationType(){
        var table="""
          <tr><td>SC कक्षा 11 हेतु Fresh आवेदन</td><td>---</td><td>---</td></tr>
          <tr><td>नवीन छात्रों द्वारा आवेदन</td><td>December 14, 2026</td><td>December 22, 2026</td></tr>
          <tr><td>संस्थान द्वारा आवेदन सत्यापन</td><td>December 23, 2026</td><td>December 28, 2026</td></tr>
          """;
        var row=Assert.Single(ScholarshipMonitor.Parse(table,false));
        Assert.Equal(new WindowRow("inter","sc","fresh",new(2026,12,14),new(2026,12,22)),row);
    }
}
