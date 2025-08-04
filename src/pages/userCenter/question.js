import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    TextInput,
    ImageBackground
} from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
//常见问题界面
export default class question extends Component {
    constructor() {
        super()
        this.state = {
            question: [
                { title: '打车前看到的预估价为什么和我支付的不一样？', answer: '打车前看到的是[预估价]，系统会根据当时的实时路况预估行驶时长、行车里程计算预估价格，预估价仅供参考。  而支付车费是根据行程' },
                { title: '同样的路线，为什么这次打车比以前要贵？', answer: '打车前看到的是[预估价]，系统会根据当时的实时路况预估行驶时长、行车里程计算预估价格，预估价仅供参考。  而支付车费是根据行程' },
                { title: '高速费、路桥费、停车费需要我来出吗？', answer: '打车前看到的是[预估价]，系统会根据当时的实时路况预估行驶时长、行车里程计算预估价格，预估价仅供参考。  而支付车费是根据行程' }
            ]
        }
    }

    changeActive(index){
        let {question} = this.state
        question.forEach((item,i)=>{
            if(index==i){
                item.active = !item.active
            }else{
                item.active = false
            }
        })
        this.setState({
            question
        })
    }

    _renderRows(item, index) {
        return (
            <View style={styles.list_item} key={index}>
                <TouchableOpacity activeOpacity={1} onPress={()=>this.changeActive(index)} style={styles.title_view}>
                    <ImageBackground
                        source={require('../../static/list_bar.png')}
                        style={{ width: 21, height: 21, marginTop: 4 }}
                    >
                        <View style={styles.list_bar}>
                            <Text style={{ fontSize: 9, color: '#000000', fontWeight: 'bold' }}>Q{index + 1}</Text>
                        </View>
                    </ImageBackground>
                    <View style={{ flex: 1, paddingHorizontal: 10 }}>
                        <Text style={{ fontSize: 13, color: "#182E3F" }}>{item.title}</Text>
                    </View>
                    <Icon size={12} color="#666666" name={item.active ? 'chevron-up-outline' : 'chevron-down-outline'} />
                </TouchableOpacity>
                {
                    item.active ?
                        <View style={{ paddingLeft: 45, paddingRight: 20, paddingBottom: 15 }}>
                            <Text style={{ fontSize: 12, color: '#465157',lineHeight:18 }}>{item.answer}</Text>
                        </View> : null
                }
            </View>
        )
    }

    render() {
        let { question } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: '#f7f7f7' }}>
                <Header navigation={this.props.navigation} initObj={{ title: '常见问题' }} />
                <ScrollView style={{ flex: 1 }}>
                    {
                        question.map((item, index) => {
                            return this._renderRows(item, index)
                        })
                    }
                </ScrollView>
            </View>
        )
    }
}
const styles = StyleSheet.create({
    list_item: {
        backgroundColor: "#fff",
        borderBottomWidth: 1,
        borderBottomColor: "#EEEEEE",
        paddingVertical: 5
    },
    title_view: {
        height: 50,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 15
    },
    list_bar: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        paddingTop: 2,
        alignItems: 'center',
    }
})